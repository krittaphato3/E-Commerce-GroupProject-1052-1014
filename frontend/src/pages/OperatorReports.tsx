import { useEffect, useState, type FormEvent } from "react";
import { ApiRequestError } from "../api/client";
import type { OrderStatus } from "../api/orders";
import { fetchSalesReport, type SalesReport } from "../api/reports";
import { formatThb, statusLabel } from "../lib/format";

const STATUS_ORDER: ReadonlyArray<OrderStatus> = [
  "PENDING",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "COMPLETED",
  "CANCELLED",
  "REJECTED",
];

function todayInBangkok(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function formatError(err: unknown): { message: string; isValidation: boolean } {
  if (err instanceof ApiRequestError && err.status === 400) {
    if (Array.isArray(err.details) && err.details.length > 0) {
      const messages = (err.details as Array<{ message?: string }>)
        .map((d) => d.message)
        .filter((m): m is string => Boolean(m));
      if (messages.length > 0) return { message: messages.join("; "), isValidation: true };
    }
    return { message: err.message, isValidation: true };
  }
  return { message: "Could not load sales report. Please try again.", isValidation: false };
}

export function OperatorReports() {
  const initialDate = todayInBangkok();
  const [from, setFrom] = useState(initialDate);
  const [to, setTo] = useState(initialDate);
  const [appliedRange, setAppliedRange] = useState<{ from: string; to: string }>({
    from: initialDate,
    to: initialDate,
  });

  const [report, setReport] = useState<SalesReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isValidationError, setIsValidationError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);
    setIsValidationError(false);

    fetchSalesReport(appliedRange.from, appliedRange.to)
      .then((result) => {
        if (!cancelled) setReport(result.report);
      })
      .catch((err) => {
        if (cancelled) return;
        const formatted = formatError(err);
        setError(formatted.message);
        setIsValidationError(formatted.isValidation);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [appliedRange.from, appliedRange.to, reloadKey]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setAppliedRange({ from, to });
    setReloadKey((k) => k + 1);
  }

  const totalOrders = report
    ? Object.values(report.orderCountByStatus).reduce((sum, count) => sum + count, 0)
    : 0;

  return (
    <section>
      <h1 className="h3 mb-3">Sales report</h1>

      <form className="row g-2 align-items-end mb-3" onSubmit={handleSubmit}>
        <div className="col-sm-3">
          <label htmlFor="report-from" className="form-label small mb-1">
            From
          </label>
          <input
            id="report-from"
            type="date"
            className="form-control form-control-sm"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </div>
        <div className="col-sm-3">
          <label htmlFor="report-to" className="form-label small mb-1">
            To
          </label>
          <input
            id="report-to"
            type="date"
            className="form-control form-control-sm"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
        <div className="col-sm-3">
          <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
            Show report
          </button>
        </div>
      </form>

      {loading ? (
        <p className="text-muted">Loading report…</p>
      ) : error ? (
        <div className="mb-3">
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
          {!isValidationError && (
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={() => setReloadKey((k) => k + 1)}
            >
              Retry
            </button>
          )}
        </div>
      ) : report && totalOrders === 0 ? (
        <p className="text-muted">No orders in this period.</p>
      ) : (
        report && (
          <div className="d-flex flex-column gap-4">
            <div className="row g-3">
              <div className="col-sm-4">
                <div className="card">
                  <div className="card-body">
                    <div className="text-muted small">Total sales</div>
                    <div className="h4 mb-0">{formatThb(report.totalSalesSatang)}</div>
                  </div>
                </div>
              </div>
              <div className="col-sm-4">
                <div className="card">
                  <div className="card-body">
                    <div className="text-muted small">Paid orders</div>
                    <div className="h4 mb-0">{report.salesOrderCount}</div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h2 className="h5 mb-2">Orders by status</h2>
              <table className="table table-sm align-middle">
                <thead>
                  <tr>
                    <th scope="col">Status</th>
                    <th scope="col" className="text-end">
                      Count
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {STATUS_ORDER.map((status) => (
                    <tr key={status}>
                      <td>{statusLabel(status)}</td>
                      <td className="text-end">{report.orderCountByStatus[status]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div>
              <h2 className="h5 mb-2">Top-selling items</h2>
              {report.topItems.length === 0 ? (
                <p className="text-muted">No sales in this period.</p>
              ) : (
                <table className="table table-sm align-middle">
                  <thead>
                    <tr>
                      <th scope="col">Item</th>
                      <th scope="col" className="text-end">
                        Quantity
                      </th>
                      <th scope="col" className="text-end">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.topItems.map((item) => (
                      <tr key={item.menuItemId}>
                        <td>{item.itemName}</td>
                        <td className="text-end">{item.quantity}</td>
                        <td className="text-end">{formatThb(item.salesSatang)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )
      )}
    </section>
  );
}
