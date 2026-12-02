import { Link, Outlet, createRootRoute } from '@tanstack/react-router'

export const Route = createRootRoute({
  component: () => (
    <div className="container">
      <header className="nav">
        <Link to="/tasks" className="brand">
          Task Board
        </Link>
        <div className="nav-links">
          <Link to="/tasks">Board</Link>
          <Link to="/tasks/new">+ New Task</Link>
        </div>
      </header>
      <Outlet />
    </div>
  ),
})
