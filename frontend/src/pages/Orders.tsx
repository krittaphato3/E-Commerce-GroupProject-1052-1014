import { useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ApiRequestError } from "../api/client";
import {
  fetchMyOrders,
  type OrderListFilterQuery,
  type OrderStatus,
  type OrderSummary,
} from "../api/orders";
import { formatDateTime, formatThb, statusLabel } from "../lib/format";

const STATUS_OPTIONS: Array<{ label: string; value: OrderStatus | "" }> = [
  { label: "All", value: "" },
  { label: "Pending", value: "PENDING" },
  { label: "Accepted", value: "ACCEPTED" },
  { label: "Preparing", value: "PREPARING" },
  { label: "Ready", value: "READY" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Cancelled", value: "CANCELLED" },
  { label: "Rejected", value: "REJECTED" },
];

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

export function Orders() {
  const [searchParams, setSearchParams] = useSearchParams();

  const appliedStatus = (searchParams.get("status") ?? "") as OrderStatus | "";
  const appliedFrom = searchParams.get("from") ?? "";
  const appliedTo = searchParams.get("to") ?? "";
  const appliedOrderNumber = searchParams.get("orderNumber") ?? "";
  const appliedPage = parsePageParam(searchParams.get("page"));

  const [draftStatus, setDraftStatus] = useState<OrderStatus | "">(appliedStatus);
  const [draftFrom, setDraftFrom] = useState(appliedFrom);
  const [draftTo, setDraftTo] = useState(appliedTo);
  const [draftOrderNumber, setDraftOrderNumber] = useState(appliedOrderNumber);

  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isValidationError, setIsValidationError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const hasFilters = Boolean(
    appliedStatus || appliedFrom || appliedTo || appliedOrderNumber
  );

  useEffect(() => {
    setDraftStatus(appliedStatus);
    setDraftFrom(appliedFrom);
    setDraftTo(appliedTo);
    setDraftOrderNumber(appliedOrderNumber);
  }, [appliedStatus, appliedFrom, appliedTo, appliedOrderNumber]);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);
    setIsValidationError(false);

    const query: OrderListFilterQuery = {};
    if (appliedStatus) query.status = appliedStatus;
    if (appliedFrom) query.from = appliedFrom;
    if (appliedTo) query.to = appliedTo;
    if (appliedOrderNumber) query.orderNumber = appliedOrderNumber;
    if (appliedPage > 1) query.page = appliedPage;
    const hasQuery = Object.keys(query).length > 0;

    (hasQuery ? fetchMyOrders(query) : fetchMyOrders())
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
        setError(formatQueryError(err, "Could not load your orders. Please try again."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [appliedStatus, appliedFrom, appliedTo, appliedOrderNumber, appliedPage, reloadKey]);

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    const next = new URLSearchParams();
    if (draftStatus) next.set("status", draftStatus);
    if (draftFrom.trim()) next.set("from", draftFrom.trim());
    if (draftTo.trim()) next.set("to", draftTo.trim());
    if (draftOrderNumber.trim()) next.set("orderNumber", draftOrderNumber.trim());
    next.set("page", "1");
    setSearchParams(next);
    setReloadKey((k) => k + 1);
  }

  function handleClear() {
    setDraftStatus("");
    setDraftFrom("");
    setDraftTo("");
    setDraftOrderNumber("");
    setSearchParams(new URLSearchParams());
    setReloadKey((k) => k + 1);
  }

  function goToPage(nextPage: number) {
    const next = new URLSearchParams(searchParams);
    if (nextPage <= 1) next.delete("page");
    else next.set("page", String(nextPage));
    setSearchParams(next);
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  if (loading) {
    return <p className="text-muted">Loading…</p>;
  }

  if (error && !isValidationError) {
    return (
      <section>
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
        <button
          type="button"
          className="btn btn-outline-primary btn-sm"
          onClick={() => setReloadKey((key) => key + 1)}
        >
          Retry
        </button>
      </section>
    );
  }

  return (
    <section>
      <h1 className="h3 mb-3">My orders</h1>

      <form className="row g-2 align-items-end mb-3" onSubmit={handleSearch}>
        <div className="col-sm-3">
          <label htmlFor="my-orders-status" className="form-label small mb-1">
            Status
          </label>
          <select
            id="my-orders-status"
            className="form-select form-select-sm"
            value={draftStatus}
            onChange={(e) => setDraftStatus(e.target.value as OrderStatus | "")}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="col-sm-2">
          <label htmlFor="my-orders-from" className="form-label small mb-1">
            From
          </label>
          <input
            id="my-orders-from"
            type="date"
            className="form-control form-control-sm"
            value={draftFrom}
            onChange={(e) => setDraftFrom(e.target.value)}
          />
        </div>
        <div className="col-sm-2">
          <label htmlFor="my-orders-to" className="form-label small mb-1">
            To
          </label>
          <input
            id="my-orders-to"
            type="date"
            className="form-control form-control-sm"
            value={draftTo}
            onChange={(e) => setDraftTo(e.target.value)}
          />
        </div>
        <div className="col-sm-3">
          <label htmlFor="my-orders-number" className="form-label small mb-1">
            Order number
          </label>
          <input
            id="my-orders-number"
            type="text"
            className="form-control form-control-sm"
            placeholder="CB-000012"
            value={draftOrderNumber}
            onChange={(e) => setDraftOrderNumber(e.target.value)}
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

      {error && isValidationError && (
        <div className="alert alert-danger mb-3" role="alert">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <p className="text-muted">
          {hasFilters ? "No orders match these filters." : "You have no orders yet."}
        </p>
      ) : (
        <table className="table align-middle">
          <thead>
            <tr>
              <th scope="col">Order</th>
              <th scope="col">Placed</th>
              <th scope="col">Status</th>
              <th scope="col" className="text-end">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>
                  <Link to={`/orders/${order.id}`}>{order.orderNumber}</Link>
                </td>
                <td>{formatDateTime(order.createdAt)}</td>
                <td>
                  <span className="badge bg-primary">{statusLabel(order.status)}</span>
                </td>
                <td className="text-end">{formatThb(order.totalSatang)}</td>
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
    </section>
  );
}
