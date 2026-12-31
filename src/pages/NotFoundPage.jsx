import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="section">
      <div className="container card narrow center">
        <h1>404</h1>
        <p className="muted">Page not found.</p>
        <Link className="btn btn-primary" to="/">
          Home
        </Link>
      </div>
    </section>
  );
}