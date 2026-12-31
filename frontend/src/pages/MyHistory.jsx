
import { useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  CalendarDays,
  Check,
  ChevronRight,
  ClipboardList,
  HeartPulse,
  History,
  Info,
  Leaf,
  Plus,
  Pencil,
  Trash2,
  Users,
  X,
} from "lucide-react";

import {
  getHistory,
  addHistory,
  updateHistory,
  deleteHistory,
} from "../services/api";

import "./MyHistory.css";

const sections = [
  {
    type: "condition",
    title: "Medical Conditions",
    description: "Diagnosed conditions and ongoing health concerns.",
    icon: HeartPulse,
    color: "green",
    primaryLabel: "Condition name",
    primaryPlaceholder: "e.g. Type 2 Diabetes",
    secondaryLabel: "Additional notes",
    secondaryPlaceholder: "Diagnosis details or other notes...",
  },
  {
    type: "allergy",
    title: "Allergies",
    description: "Known allergies and reactions.",
    icon: AlertCircle,
    color: "red",
    primaryLabel: "Allergen",
    primaryPlaceholder: "e.g. Penicillin",
    secondaryLabel: "Reaction and severity",
    secondaryPlaceholder: "e.g. Skin rash...",
  },
  {
    type: "family_history",
    title: "Family History",
    description: "Health conditions reported in your family.",
    icon: Users,
    color: "purple",
    primaryLabel: "Family member and condition",
    primaryPlaceholder: "e.g. Mother - Type 2 Diabetes",
    secondaryLabel: "Additional notes",
    secondaryPlaceholder: "Add relevant details...",
  },
  {
    type: "symptom",
    title: "Symptoms",
    description: "Symptoms and health concerns you have experienced.",
    icon: Activity,
    color: "orange",
    primaryLabel: "Symptom",
    primaryPlaceholder: "e.g. Frequent headaches",
    secondaryLabel: "Description",
    secondaryPlaceholder: "Describe your experience...",
  },
  {
    type: "lifestyle",
    title: "Lifestyle",
    description: "Daily habits and health-related activities.",
    icon: Leaf,
    color: "teal",
    primaryLabel: "Activity or habit",
    primaryPlaceholder: "e.g. Regular walking",
    secondaryLabel: "Additional details",
    secondaryPlaceholder: "Tell us more...",
  },
];

function MyHistory() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [primaryValue, setPrimaryValue] = useState("");
  const [secondaryValue, setSecondaryValue] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const getCount = (type) =>
    records.filter((record) => record.record_type === type).length;

  const totalRecords = records.length;

  async function loadHistory() {
    try {
      setError("");
      const data = await getHistory();
      setRecords(data);
    } catch (err) {
      setError(err.message || "Unable to load your health history.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  function openForm(section) {
    setActiveSection(section);
    setEditingId(null);
    setPrimaryValue("");
    setSecondaryValue("");
    setError("");
  }

  function closeForm() {
    setActiveSection(null);
    setEditingId(null);
    setPrimaryValue("");
    setSecondaryValue("");
    setError("");
  }

  function editRecord(record, section) {
    setActiveSection(section);
    setEditingId(record.id);
    setPrimaryValue(record.value);
    setSecondaryValue(record.details || "");
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!primaryValue.trim()) {
      setError("Please fill in the required field.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const record = {
        record_type: activeSection.type,
        value: primaryValue.trim(),
        details: secondaryValue.trim(),
      };

      if (editingId !== null) {
        await updateHistory(editingId, record);
      } else {
        await addHistory(record);
      }

      closeForm();
      await loadHistory();
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this record?")) {
      return;
    }

    try {
      setError("");
      await deleteHistory(id);
      await loadHistory();
    } catch (err) {
      setError(err.message || "Unable to delete this record.");
    }
  }

  return (
    <main className="history-page">
      <header className="history-header">
        <div className="history-heading-content">
          <div className="history-breadcrumb">
            <span>My Health</span>
            <ChevronRight size={14} />
            <span className="breadcrumb-current">My History</span>
          </div>

          <div className="history-title-row">
            <div>
              <h1>My Health History</h1>
              <p className="history-subtitle">
                Your personal health information, organised in one place.
                Keep your records updated as your health journey evolves.
              </p>
            </div>

            <div className="history-header-icon">
              <ClipboardList size={30} strokeWidth={1.6} />
            </div>
          </div>
        </div>
      </header>

      {error && !activeSection && (
        <div className="history-alert">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {loading ? (
        <div className="history-loading">
          <span className="loading-spinner" />
          Loading your health history...
        </div>
      ) : (
        <div className="history-layout">
          <div className="history-main">
            <div className="section-intro">
              <div>
                <h2>Your health records</h2>
                <p>Manage your information by category.</p>
              </div>
              <span className="record-count-label">
                {totalRecords} {totalRecords === 1 ? "record" : "records"}
              </span>
            </div>

            <div className="history-sections">
              {sections.map((section) => {
                const sectionRecords = records.filter(
                  (record) => record.record_type === section.type
                );

                const Icon = section.icon;

                return (
                  <section
                    className="history-section"
                    key={section.type}
                  >
                    <div className="section-heading">
                      <div className="section-title-group">
                        <div className={`section-icon ${section.color}`}>
                          <Icon size={21} strokeWidth={1.8} />
                        </div>

                        <div>
                          <h3>{section.title}</h3>
                          <p>{section.description}</p>
                        </div>
                      </div>

                      <button
                        className="add-record-button"
                        onClick={() => openForm(section)}
                      >
                        <Plus size={16} />
                        <span>Add</span>
                      </button>
                    </div>

                    {sectionRecords.length === 0 ? (
                      <div className="empty-section">
                        <Info size={16} />
                        <span>No information added yet.</span>
                      </div>
                    ) : (
                      <div className="history-records">
                        {sectionRecords.map((record) => (
                          <article
                            className="history-record"
                            key={record.id}
                          >
                            <div className="record-indicator" />

                            <div className="record-content">
                              <h4>{record.value}</h4>

                              {record.details && (
                                <p>{record.details}</p>
                              )}

                              <span className="record-source">
                                <Check size={12} />
                                Patient-entered
                              </span>
                            </div>

                            <div className="record-actions">
                              <button
                                className="record-action edit-action"
                                onClick={() => editRecord(record, section)}
                                aria-label={`Edit ${record.value}`}
                                title="Edit record"
                              >
                                <Pencil size={15} />
                              </button>

                              <button
                                className="record-action delete-action"
                                onClick={() => handleDelete(record.id)}
                                aria-label={`Delete ${record.value}`}
                                title="Delete record"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          </div>

          <aside className="history-summary">
            <div className="summary-heading">
              <div className="summary-heading-icon">
                <History size={19} />
              </div>
              <div>
                <h2>History Snapshot</h2>
                <p>Your records at a glance</p>
              </div>
            </div>

            <div className="summary-total">
              <div>
                <span>Total health records</span>
                <strong>{totalRecords}</strong>
              </div>
              <div className="summary-total-icon">
                <ClipboardList size={24} />
              </div>
            </div>

            <div className="summary-categories">
              <h3>By category</h3>

              {sections.map((section) => {
                const Icon = section.icon;
                const count = getCount(section.type);

                return (
                  <div
                    className="summary-item"
                    key={section.type}
                  >
                    <div className="summary-item-label">
                      <Icon size={16} />
                      <span>{section.title}</span>
                    </div>
                    <strong>{count}</strong>
                  </div>
                );
              })}
            </div>

            {totalRecords === 0 ? (
              <div className="summary-empty">
                <Info size={17} />
                <p>
                  Your health history is currently empty. Add information
                  to start building your personal record.
                </p>
              </div>
            ) : (
              <div className="summary-note">
                <Check size={16} />
                <p>
                  Your information is saved in your personal health record.
                </p>
              </div>
            )}

            <div className="summary-disclaimer">
              This snapshot reflects patient-entered information only.
            </div>
          </aside>
        </div>
      )}

      {activeSection && (
        <div
          className="history-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              closeForm();
            }
          }}
        >
          <div
            className="history-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="history-modal-title"
          >
            <div className="modal-heading">
              <div className="modal-title-icon">
                {(() => {
                  const Icon = activeSection.icon;
                  return <Icon size={21} />;
                })()}
              </div>

              <div className="modal-heading-text">
                <span>
                  {editingId !== null
                    ? "UPDATE HEALTH RECORD"
                    : "NEW HEALTH RECORD"}
                </span>
                <h2 id="history-modal-title">
                  {editingId !== null ? "Edit" : "Add"}{" "}
                  {activeSection.title}
                </h2>
              </div>

              <button
                className="close-modal-button"
                onClick={closeForm}
                aria-label="Close form"
                type="button"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-intro">
                Add accurate information to help keep your health history
                up to date.
              </div>

              <label>
                {activeSection.primaryLabel}
                <input
                  type="text"
                  value={primaryValue}
                  onChange={(event) =>
                    setPrimaryValue(event.target.value)
                  }
                  placeholder={activeSection.primaryPlaceholder}
                  required
                  autoFocus
                />
              </label>

              <label>
                {activeSection.secondaryLabel}
                <textarea
                  value={secondaryValue}
                  onChange={(event) =>
                    setSecondaryValue(event.target.value)
                  }
                  placeholder={activeSection.secondaryPlaceholder}
                  rows={4}
                />
              </label>

              <div className="form-source-note">
                <Info size={15} />
                <span>
                  This entry will be identified as patient-entered
                  information.
                </span>
              </div>

              {error && (
                <div className="history-alert">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-button"
                  disabled={saving}
                >
                  {saving ? (
                    "Saving..."
                  ) : (
                    <>
                      <Check size={16} />
                      {editingId !== null ? "Save changes" : "Save record"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default MyHistory;
