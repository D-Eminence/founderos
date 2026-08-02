export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">
          Welcome back, Oyeleye
        </h1>
        <p className="text-[var(--color-text-secondary)] mt-1">
          Here’s what’s happening with your company this week.
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Contribution Score", value: "92", sub: "Weekly · Excellent" },
          { label: "Current Equity", value: "20.0%", sub: "No adjustments" },
          { label: "Tasks Completed", value: "14", sub: "This week" },
          { label: "Weekly Status", value: "Met", sub: "Requirement satisfied" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="p-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]"
          >
            <p className="text-sm text-[var(--color-text-secondary)]">{stat.label}</p>
            <p className="text-2xl font-bold mt-1 text-[var(--color-text-primary)]">
              {stat.value}
            </p>
            <p className="text-xs text-[var(--color-text-tertiary)] mt-1">{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Two column */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Tasks */}
        <div className="lg:col-span-2 p-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-[var(--color-text-primary)]">Today’s Tasks</h2>
            <button className="text-sm text-[var(--color-primary)] font-medium">
              View all
            </button>
          </div>
          <div className="space-y-3">
            {[
              { title: "Finalize Q3 product roadmap", status: "In Progress", due: "Today" },
              { title: "Review investor deck feedback", status: "Review", due: "Today" },
              { title: "Publish weekly product update", status: "Todo", due: "Tomorrow" },
            ].map((task) => (
              <div
                key={task.title}
                className="flex items-center justify-between p-3 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-surface-2)] transition-colors"
              >
                <div>
                  <p className="text-sm font-medium text-[var(--color-text-primary)]">
                    {task.title}
                  </p>
                  <p className="text-xs text-[var(--color-text-tertiary)] mt-0.5">
                    Due {task.due}
                  </p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)] font-medium">
                  {task.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Latest Activity */}
        <div className="p-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
          <h2 className="font-semibold text-[var(--color-text-primary)] mb-4">
            Latest Activity
          </h2>
          <div className="space-y-4">
            {[
              { actor: "You", action: "completed a task", time: "2h ago" },
              { actor: "Ada", action: "approved content", time: "4h ago" },
              { actor: "System", action: "weekly requirement met", time: "1d ago" },
              { actor: "Tunde", action: "requested extension", time: "1d ago" },
            ].map((item, i) => (
              <div key={i} className="flex gap-3">
                <div className="w-2 h-2 mt-1.5 rounded-full bg-[var(--color-accent)] shrink-0" />
                <div>
                  <p className="text-sm text-[var(--color-text-primary)]">
                    <span className="font-medium">{item.actor}</span> {item.action}
                  </p>
                  <p className="text-xs text-[var(--color-text-tertiary)]">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
