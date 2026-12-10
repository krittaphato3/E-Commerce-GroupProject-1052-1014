import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  acceptOrder,
  completeOrder,
  fetchOperatorOrders,
  markOrderReady,
  operatorCancelOrder,
  rejectOrder,
  startOrder,
  type Order,
  type OperatorOrderSummary,
  type OrderListFilterQuery,
  type OrderStatus,
} from "../api/orders";
import { ApiRequestError } from "../api/client";
import { RejectOrderDialog } from "../components/RejectOrderDialog";
import { formatDateTime, formatThb, paymentStatusLabel, statusLabel } from "../lib/format";

const FILTER_OPTIONS: Array<{ label: string; value: OrderStatus | "" }> = [
  { label: "Pending", value: "PENDING" },
  { label: "All", value: "" },
  { label: "Accepted", value: "ACCEPTED" },
  { label: "Preparing", value: "PREPARING" },
  { label: "Ready", value: "READY" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Cancelled", value: "CANCELLED" },
  { label: "Rejected", value: "REJECTED" },
];

interface FulfilmentAction {
  label: string;
  next: OrderStatus;
  run: (id: number) => Promise<unknown>;
}

/**
 * The one fulfilment step a row offers, or null. This only decides which button is
 * shown; the API enforces the transition and payment rules (BR-06, BR-09).
 */
function fulfilmentAction(order: OperatorOrderSummary): FulfilmentAction | null {
  switch (order.status) {
    case "ACCEPTED":
      return order.paymentStatus === "PAID"
        ? { label: "Start preparing", next: "PREPARING", run: (id) => startOrder(id) }
        : null;
    case "PREPARING":
      return { label: "Mark ready", next: "READY", run: (id) => markOrderReady(id) };
    case "READY":
      return { label: "Complete", next: "COMPLETED", run: (id) => completeOrder(id) };
    default:
      return null;
  }
}

/** What the reject dialog shows for a failed request other than 409. */
function rejectErrorMessage(err: unknown): string {
  if (!(err instanceof ApiRequestError) || err.status >= 500) {
    return "Could not reject this order. Please try again.";
  }

  if (err.status === 400 && Array.isArray(err.details)) {
    const detail = (err.details as Array<{ field?: string; message?: string }>).find(
      (entry) => entry.field === "reason"
    );
    if (detail?.message) return detail.message;
  }

  return err.message;
}

function parsePageParam(raw: string | null): number {
  if (!raw || !/^\d+$/.test(raw)) return 1;
  const parsed = Number(raw);
  return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : 1;
}

function formatQueryError(err: unknown, fallback: string): string {
  if (err instanceof ApiRequestError && err.status === 400) {
    if (Array.isArray(err.details) && err.details.length > 0) {
      const messages = (err.details as Array<{ message?: string }>)
        .map((d) => d.message)
        .filter((m): m is string => Boolean(m));
      if (messages.length > 0) return messages.join("; ");
    }
    return err.message;
  }
  return fallback;
}

const CANCEL_PROMPT_UNPAID = "Cancel this order?";
const CANCEL_PROMPT_PAID = "Cancel this order and refund the payment (simulated)?";

export function OperatorOrders() {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawStatus = searchParams.get("status");
  const statusFilter: OrderStatus | "" =
    rawStatus === "ALL" ? "" : ((rawStatus as OrderStatus | null) ?? "PENDING");
  const appliedFrom = searchParams.get("from") ?? "";
  const appliedTo = searchParams.get("to") ?? "";
  const appliedOrderNumber = searchParams.get("orderNumber") ?? "";
  const appliedCustomerName = searchParams.get("customerName") ?? "";
  const appliedPage = parsePageParam(searchParams.get("page"));

  const [draftFrom, setDraftFrom] = useState(appliedFrom);
  const [draftTo, setDraftTo] = useState(appliedTo);
  const [draftOrderNumber, setDraftOrderNumber] = useState(appliedOrderNumber);
  const [draftCustomerName, setDraftCustomerName] = useState(appliedCustomerName);

  const [orders, setOrders] = useState<OperatorOrderSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isValidationError, setIsValidationError] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [acceptingId, setAcceptingId] = useState<number | null>(null);
  const [updatingIds, setUpdatingIds] = useState<ReadonlySet<number>>(new Set());
  const [rejectTarget, setRejectTarget] = useState<OperatorOrderSummary | null>(null);
  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [rejectError, setRejectError] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<number | null>(null);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const statusFilterRef = useRef(statusFilter);
  statusFilterRef.current = statusFilter;

  const ordersRef = useRef(orders);
  ordersRef.current = orders;

  const hasSearchFilters = Boolean(
    appliedFrom || appliedTo || appliedOrderNumber || appliedCustomerName
  );

  useEffect(() => {
    setDraftFrom(appliedFrom);
    setDraftTo(appliedTo);
    setDraftOrderNumber(appliedOrderNumber);
    setDraftCustomerName(appliedCustomerName);
  }, [appliedFrom, appliedTo, appliedOrderNumber, appliedCustomerName]);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setLoadError(null);
    setIsValidationError(false);

    const extraQuery: Omit<OrderListFilterQuery, "status"> = {};
    if (appliedFrom) extraQuery.from = appliedFrom;
    if (appliedTo) extraQuery.to = appliedTo;
    if (appliedOrderNumber) extraQuery.orderNumber = appliedOrderNumber;
    if (appliedCustomerName) extraQuery.customerName = appliedCustomerName;
    if (appliedPage > 1) extraQuery.page = appliedPage;
    const hasExtra = Object.keys(extraQuery).length > 0;
    const statusArg = statusFilter === "" ? undefined : statusFilter;

    (hasExtra ? fetchOperatorOrders(statusArg, extraQuery) : fetchOperatorOrders(statusArg))
      .then((result) => {
        if (cancelled) return;
        const nextTotal = result.total ?? result.orders.length;
        const nextPageSize = result.pageSize ?? 20;
        const totalPages = Math.max(1, Math.ceil(nextTotal / nextPageSize));

        if (appliedPage > totalPages && nextTotal > 0) {
          const next = new URLSearchParams(searchParams);
          if (totalPages <= 1) next.delete("page");
          else next.set("page", String(totalPages));
          setSearchParams(next, { replace: true });
          return;
        }

        setOrders(result.orders);
        setTotal(nextTotal);
        setPageSize(nextPageSize);
      })
      .catch((err) => {
        if (cancelled) return;
        setIsValidationError(err instanceof ApiRequestError && err.status === 400);
        setLoadError(formatQueryError(err, "Could not load incoming orders. Please try again."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [statusFilter, appliedFrom, appliedTo, appliedOrderNumber, appliedCustomerName, appliedPage, reloadKey]);

  function setStatusFilter(nextStatus: OrderStatus | "") {
    const next = new URLSearchParams(searchParams);
    if (nextStatus === "PENDING") next.delete("status");
    else if (nextStatus === "") next.set("status", "ALL");
    else next.set("status", nextStatus);
    next.delete("page");
    setSearchParams(next);
  }

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    const next = new URLSearchParams();
    if (statusFilter === "") next.set("status", "ALL");
    else if (statusFilter !== "PENDING") next.set("status", statusFilter);
    if (draftFrom.trim()) next.set("from", draftFrom.trim());
    if (draftTo.trim()) next.set("to", draftTo.trim());
    if (draftOrderNumber.trim()) next.set("orderNumber", draftOrderNumber.trim());
    if (draftCustomerName.trim()) next.set("customerName", draftCustomerName.trim());
    next.set("page", "1");
    setSearchParams(next);
    setReloadKey((k) => k + 1);
  }

  function handleClear() {
    setDraftFrom("");
    setDraftTo("");
    setDraftOrderNumber("");
    setDraftCustomerName("");
    const next = new URLSearchParams();
    if (statusFilter === "") next.set("status", "ALL");
    else if (statusFilter !== "PENDING") next.set("status", statusFilter);
    setSearchParams(next);
    setReloadKey((k) => k + 1);
  }

  function goToPage(nextPage: number) {
    const next = new URLSearchParams(searchParams);
    if (nextPage <= 1) next.delete("page");
    else next.set("page", String(nextPage));
    setSearchParams(next);
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  async function handleAccept(orderId: number) {
    const filterAtClick = statusFilterRef.current;
    setAcceptingId(orderId);
    setActionError(null);

    try {
      await acceptOrder(orderId);
      const currentFilter = statusFilterRef.current;
      const orderInList = ordersRef.current.some((o) => o.id === orderId);

      if (
        currentFilter !== filterAtClick ||
        (!orderInList && (currentFilter === "" || currentFilter === "ACCEPTED"))
      ) {
        setReloadKey((k) => k + 1);
      } else {
        // In-place row update per Decision 2 when active filter is unchanged
        setOrders((current) =>
          current.map((order) =>
            order.id === orderId ? { ...order, status: "ACCEPTED" } : order
          )
        );
      }
    } catch (err) {
      if (err instanceof ApiRequestError && (err.status === 409 || err.code === "INVALID_TRANSITION")) {
        setActionError("This order was already handled.");
        setReloadKey((k) => k + 1);
      } else {
        setActionError(
          err instanceof ApiRequestError
            ? err.message
            : "Could not accept order. Please try again."
        );
      }
    } finally {
      setAcceptingId(null);
    }
  }

  /** Shows an order's new status after an action that moves it out of its old one. */
  function showNewStatus(orderId: number, next: OrderStatus, filterAtClick: OrderStatus | "") {
    // Only the unchanged "All" view still matches the new status and can be updated in place.
    const canUpdateInPlace =
      statusFilterRef.current === "" &&
      filterAtClick === "" &&
      ordersRef.current.some((o) => o.id === orderId);

    if (canUpdateInPlace) {
      setOrders((current) =>
        current.map((order) => (order.id === orderId ? { ...order, status: next } : order))
      );
    } else {
      setReloadKey((k) => k + 1);
    }
  }

  async function handleReject(orderId: number, reason: string) {
    const filterAtClick = statusFilterRef.current;
    setRejectingId(orderId);
    setRejectError(null);
    setActionError(null);

    try {
      await rejectOrder(orderId, reason);
      setRejectTarget(null);
      showNewStatus(orderId, "REJECTED", filterAtClick);
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 409) {
        setRejectTarget(null);
        setActionError("This order was already handled.");
        setReloadKey((k) => k + 1);
      } else {
        setRejectError(rejectErrorMessage(err));
      }
    } finally {
      setRejectingId(null);
    }
  }

  /** Shows a cancelled order's new status and payment status, or reloads when the filter no longer matches. */
  function showCancelled(updated: Order, filterAtClick: OrderStatus | "") {
    const canUpdateInPlace =
      statusFilterRef.current === "" &&
      filterAtClick === "" &&
      ordersRef.current.some((o) => o.id === updated.id);

    if (canUpdateInPlace) {
      setOrders((current) =>
        current.map((order) =>
          order.id === updated.id
            ? { ...order, status: updated.status, paymentStatus: updated.paymentStatus }
            : order
        )
      );
    } else {
      setReloadKey((k) => k + 1);
    }
  }

  async function handleOperatorCancel(orderId: number) {
    const filterAtClick = statusFilterRef.current;
    setCancellingId(orderId);
    setActionError(null);

    try {
      const result = await operatorCancelOrder(orderId);
      setConfirmCancelId(null);
      showCancelled(result.order, filterAtClick);
    } catch (err) {
      setConfirmCancelId(null);
      if (err instanceof ApiRequestError && err.status === 409) {
        setActionError("This order can no longer be cancelled.");
        setReloadKey((k) => k + 1);
      } else {
        setActionError(
          err instanceof ApiRequestError && err.status < 500
            ? err.message
            : "Could not cancel this order. Please try again."
        );
      }
    } finally {
      setCancellingId(null);
    }
  }

  async function handleFulfilment(orderId: number, action: FulfilmentAction) {
    const filterAtClick = statusFilterRef.current;
    setUpdatingIds((current) => new Set(current).add(orderId));
    setActionError(null);

    try {
      await action.run(orderId);
      showNewStatus(orderId, action.next, filterAtClick);
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 409) {
        setActionError(err.message);
        setReloadKey((k) => k + 1);
      } else {
        setActionError(
          err instanceof ApiRequestError && err.status < 500
            ? err.message
            : "Could not update this order. Please try again."
        );
      }
    } finally {
      setUpdatingIds((current) => {
        const remaining = new Set(current);
        remaining.delete(orderId);
        return remaining;
      });
    }
  }

  function renderAction(order: OperatorOrderSummary) {
    if (order.status === "PENDING") {
      return (
        <div className="d-flex justify-content-end gap-2">
          <button
            type="button"
            className="btn btn-success btn-sm"
            onClick={() => handleAccept(order.id)}
            disabled={acceptingId === order.id || rejectingId === order.id}
          >
            {acceptingId === order.id ? "Accepting…" : "Accept"}
          </button>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={() => {
              setRejectError(null);
              setRejectTarget(order);
            }}
            disabled={acceptingId === order.id || rejectingId !== null}
          >
            Reject
          </button>
        </div>
      );
    }

    if (order.status === "ACCEPTED") {
      const action = fulfilmentAction(order);
      const updating = updatingIds.has(order.id);
      const cancelling = cancellingId === order.id;

      return (
        <div className="d-flex flex-wrap justify-content-end align-items-center gap-2">
          {action ? (
            <button
              type="button"
              className="btn btn-success btn-sm"
              onClick={() => handleFulfilment(order.id, action)}
              disabled={updating || cancelling}
            >
              {updating ? "Updating…" : action.label}
            </button>
          ) : (
            <span className="text-muted small">Awaiting payment</span>
          )}
          {confirmCancelId === order.id ? (
            <span className="d-flex flex-wrap align-items-center gap-2">
              <span className="fw-semibold small">
                {order.paymentStatus === "PAID" ? CANCEL_PROMPT_PAID : CANCEL_PROMPT_UNPAID}
              </span>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                disabled={cancelling}
                onClick={() => handleOperatorCancel(order.id)}
              >
                {cancelling ? "Cancelling…" : "Yes, cancel"}
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                disabled={cancelling}
                onClick={() => setConfirmCancelId(null)}
              >
                Keep order
              </button>
            </span>
          ) : (
            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              disabled={updating}
              onClick={() => {
                setActionError(null);
                setConfirmCancelId(order.id);
              }}
            >
              Cancel order
            </button>
          )}
        </div>
      );
    }

    const action = fulfilmentAction(order);
    if (!action) return null;

    const updating = updatingIds.has(order.id);
    return (
      <button
        type="button"
        className="btn btn-success btn-sm"
        onClick={() => handleFulfilment(order.id, action)}
        disabled={updating}
      >
        {updating ? "Updating…" : action.label}
      </button>
    );
  }

  return (
    <section>
      <h1 className="h3 mb-3">Incoming orders</h1>

      <div className="btn-group flex-wrap mb-3" role="group" aria-label="Status filter">
        {FILTER_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`btn btn-sm ${
              statusFilter === option.value ? "btn-primary" : "btn-outline-primary"
            }`}
            onClick={() => setStatusFilter(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <form className="row g-2 align-items-end mb-3" onSubmit={handleSearch}>
        <div className="col-sm-2">
          <label htmlFor="op-orders-from" className="form-label small mb-1">
            From
          </label>
          <input
            id="op-orders-from"
            type="date"
            className="form-control form-control-sm"
            value={draftFrom}
            onChange={(e) => setDraftFrom(e.target.value)}
          />
        </div>
        <div className="col-sm-2">
          <label htmlFor="op-orders-to" className="form-label small mb-1">
            To
          </label>
          <input
            id="op-orders-to"
            type="date"
            className="form-control form-control-sm"
            value={draftTo}
            onChange={(e) => setDraftTo(e.target.value)}
          />
        </div>
        <div className="col-sm-3">
          <label htmlFor="op-orders-number" className="form-label small mb-1">
            Order number
          </label>
          <input
            id="op-orders-number"
            type="text"
            className="form-control form-control-sm"
            placeholder="CB-000012"
            value={draftOrderNumber}
            onChange={(e) => setDraftOrderNumber(e.target.value)}
          />
        </div>
        <div className="col-sm-3">
          <label htmlFor="op-orders-customer" className="form-label small mb-1">
            Customer name
          </label>
          <input
            id="op-orders-customer"
            type="text"
            className="form-control form-control-sm"
            placeholder="Alice"
            value={draftCustomerName}
            onChange={(e) => setDraftCustomerName(e.target.value)}
          />
        </div>
        <div className="col-sm-2 d-flex gap-2">
          <button type="submit" className="btn btn-primary btn-sm">
            Search
          </button>
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={handleClear}>
            Clear
          </button>
        </div>
      </form>

      {actionError && (
        <div className="alert alert-warning mb-3" role="alert">
          {actionError}
        </div>
      )}

      {loading ? (
        <p className="text-muted">Loading orders…</p>
      ) : loadError && !isValidationError ? (
        <div>
          <div className="alert alert-danger" role="alert">
            {loadError}
          </div>
          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            onClick={() => setReloadKey((k) => k + 1)}
          >
            Retry
          </button>
        </div>
      ) : loadError && isValidationError ? (
        <div className="alert alert-danger" role="alert">
          {loadError}
        </div>
      ) : orders.length === 0 ? (
        <p className="text-muted">
          {hasSearchFilters ? "No orders match these filters." : "No orders to show."}
        </p>
      ) : (
        <table className="table align-middle">
          <thead>
            <tr>
              <th scope="col">Order</th>
              <th scope="col">Customer</th>
              <th scope="col">Items</th>
              <th scope="col" className="text-end">
                Total
              </th>
              <th scope="col">Status</th>
              <th scope="col">Payment</th>
              <th scope="col">Placed</th>
              <th scope="col" className="text-end">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>
                  <Link to={`/orders/${order.id}`}>{order.orderNumber}</Link>
                </td>
                <td>{order.customer.displayName}</td>
                <td>{order.itemCount}</td>
                <td className="text-end">{formatThb(order.totalSatang)}</td>
                <td>
                  <span className="badge bg-primary">{statusLabel(order.status)}</span>
                </td>
                <td>
                  <span
                    className={`badge ${
                      order.paymentStatus === "PAID" ? "bg-success" : "bg-secondary"
                    }`}
                  >
                    {paymentStatusLabel(order.paymentStatus)}
                  </span>
                </td>
                <td>{formatDateTime(order.createdAt)}</td>
                <td className="text-end">{renderAction(order)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {totalPages > 1 && (
        <nav aria-label="Pagination" className="d-flex align-items-center gap-2 mt-3">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            disabled={appliedPage <= 1}
            onClick={() => goToPage(appliedPage - 1)}
          >
            Previous
          </button>
          <span className="small text-muted">
            Page {appliedPage} of {totalPages}
          </span>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            disabled={appliedPage >= totalPages}
            onClick={() => goToPage(appliedPage + 1)}
          >
            Next
          </button>
        </nav>
      )}

      {rejectTarget && (
        <RejectOrderDialog
          // A different order gets a fresh, empty dialog.
          key={rejectTarget.id}
          orderNumber={rejectTarget.orderNumber}
          pending={rejectingId === rejectTarget.id}
          error={rejectError}
          onSubmit={(reason) => handleReject(rejectTarget.id, reason)}
          onClose={() => setRejectTarget(null)}
        />
      )}
    </section>
  );
}
