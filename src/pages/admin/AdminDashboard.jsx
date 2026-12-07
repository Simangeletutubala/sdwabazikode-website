import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../../firebase";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [enquiries, setEnquiries] = useState([]);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        window.location.replace("/admin");
        return;
      }

      try {
        const tokenResult = await currentUser.getIdTokenResult(true);

        if (tokenResult.claims.admin !== true) {
          await signOut(auth);
          window.location.replace("/admin");
          return;
        }

        setUser(currentUser);

        const idToken = await currentUser.getIdToken();

        const response = await fetch(`${API_BASE_URL}/api/admin/enquiries`, {
          headers: {
            Authorization: `Bearer ${idToken}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load enquiries.");
        }

        setEnquiries(data.enquiries || []);
      } catch (err) {
        console.error("Dashboard error:", err);
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  async function updateStatus(id, status) {
    try {
      const idToken = await auth.currentUser.getIdToken();

      const response = await fetch(
        `${API_BASE_URL}/api/admin/enquiries/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({ status }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed.");
      }

      setEnquiries((previous) =>
        previous.map((enquiry) =>
          enquiry.id === id ? { ...enquiry, status } : enquiry,
        ),
      );
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleLogout() {
    await signOut(auth);
    window.location.replace("/admin");
  }

  const newCount = enquiries.filter((item) => item.status === "New").length;

  const progressCount = enquiries.filter(
    (item) => item.status === "In Progress",
  ).length;

  const resolvedCount = enquiries.filter(
    (item) => item.status === "Resolved",
  ).length;

  if (loading) {
    return (
      <main className="admin-dashboard">
        <p>Loading dashboard...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="admin-dashboard">
        <p>{error}</p>
        <button onClick={handleLogout}>Sign Out</button>
      </main>
    );
  }

  return (
    <main className="admin-dashboard">
      <header className="admin-dashboard-header">
        <div>
          <span>SDWABAZIKODE</span>
          <h1>Admin Dashboard</h1>
          <p>Welcome, {user?.email}</p>
        </div>

        <button onClick={handleLogout}>Sign Out</button>
      </header>

      <section className="admin-stats">
        <article>
          <h2>{enquiries.length}</h2>
          <p>Total Enquiries</p>
        </article>

        <article>
          <h2>{newCount}</h2>
          <p>New</p>
        </article>

        <article>
          <h2>{progressCount}</h2>
          <p>In Progress</p>
        </article>

        <article>
          <h2>{resolvedCount}</h2>
          <p>Resolved</p>
        </article>
      </section>

      <section className="admin-enquiries">
        <h2>Customer Enquiries</h2>

        {enquiries.length === 0 ? (
          <p>No enquiries have been received yet.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Contact</th>
                  <th>Date</th>
                  <th>Message</th>
                  <th>Details</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {enquiries.map((enquiry) => (
                  <tr key={enquiry.id}>
                    <td>{enquiry.name}</td>
                    <td>{enquiry.service}</td>
                    <td>
                      <a href={`mailto:${enquiry.email}`}>{enquiry.email}</a>
                      {enquiry.phone && <p>{enquiry.phone}</p>}
                    </td>
                    <td>
                      {enquiry.createdAt
                        ? new Date(enquiry.createdAt).toLocaleDateString()
                        : "N/A"}
                    </td>
                    <td className="admin-message">{enquiry.message}</td>

                    <td>
                      <button
                        type="button"
                        onClick={() => setSelectedEnquiry(enquiry)}
                      >
                        View Details
                      </button>
                    </td>

                    <td>
                      <select
                        value={enquiry.status}
                        onChange={(e) =>
                          updateStatus(enquiry.id, e.target.value)
                        }
                      >
                        <option value="New">New</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedEnquiry && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h2>Enquiry Details</h2>
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                aria-label="Close enquiry details"
              >
                ×
              </button>
            </div>

            <div className="admin-modal-content">
              <p>
                <strong>Customer:</strong> {selectedEnquiry.name}
              </p>
              <p>
                <strong>Email:</strong> {selectedEnquiry.email}
              </p>
              <p>
                <strong>Phone:</strong>{" "}
                {selectedEnquiry.phone || "Not provided"}
              </p>
              <p>
                <strong>Service:</strong> {selectedEnquiry.service}
              </p>
              <p>
                <strong>Date received:</strong>{" "}
                {selectedEnquiry.createdAt
                  ? new Date(selectedEnquiry.createdAt).toLocaleString()
                  : "N/A"}
              </p>
              <p>
                <strong>Status:</strong> {selectedEnquiry.status}
              </p>

              <div className="admin-modal-message">
                <strong>Customer Message</strong>
                <p>{selectedEnquiry.message}</p>
              </div>
            </div>

            <button
              type="button"
              className="admin-modal-close"
              onClick={() => setSelectedEnquiry(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

