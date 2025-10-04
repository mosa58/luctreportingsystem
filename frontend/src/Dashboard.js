// src/Dashboard.js

import React, { useState, useEffect } from "react";
import axios from "axios";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function Dashboard({ token, role }) {
  const [activeTab, setActiveTab] = useState("reports");

  // Data states
  const [reports, setReports] = useState([]);
  const [feedbackMap, setFeedbackMap] = useState({});
  const [ratingsMap, setRatingsMap] = useState({});
  const [searchQuery, setSearchQuery] = useState("");

  const [courses, setCourses] = useState([]);
  const [newCourse, setNewCourse] = useState("");
  const [lecturerAssignments, setLecturerAssignments] = useState({});

  const [classes, setClasses] = useState([]);
  const [newClass, setNewClass] = useState("");

  const [lectures, setLectures] = useState([]);
  const [newLecture, setNewLecture] = useState("");

  const [monitoringData, setMonitoringData] = useState([]);

  // Lecturer: New report state
  const [newReport, setNewReport] = useState({
    faculty_name: "",
    class_name: "",
    week_of_reporting: "",
    date_of_lecture: "",
    course_name: "",
    course_code: "",
    lecturer_name: "",
    actual_students: "",
    total_registered_students: "",
    venue: "",
    scheduled_time: "",
    topic_taught: "",
    learning_outcomes: "",
    recommendations: "",
  });

  // ------------------ Fetch functions ------------------

  const fetchReports = async (query = "") => {
    try {
      const url = query
        ? `/api/reports/search?query=${encodeURIComponent(query)}`
        : "/api/reports/view";
      const res = await axios.get(`http://localhost:5000${url}`, {
        headers: { Authorization: token },
      });
      setReports(res.data);
    } catch (err) {
      console.error("fetchReports error:", err);
      alert("Failed to load reports");
    }
  };

  const fetchCourses = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/courses", {
        headers: { Authorization: token },
      });
      setCourses(res.data);
    } catch (err) {
      console.error("fetchCourses error:", err);
      alert("Failed to load courses");
    }
  };

  const fetchMonitoring = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/monitoring", {
        headers: { Authorization: token },
      });
      setMonitoringData(res.data);
    } catch (err) {
      console.error("fetchMonitoring error:", err);
      alert("Failed to load monitoring data");
    }
  };

  const fetchClasses = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/classes", {
        headers: { Authorization: token },
      });
      setClasses(res.data);
    } catch (err) {
      console.error("fetchClasses error:", err);
      alert("Failed to load classes");
    }
  };

  const fetchLectures = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/lectures", {
        headers: { Authorization: token },
      });
      setLectures(res.data);
    } catch (err) {
      console.error("fetchLectures error:", err);
      alert("Failed to load lectures");
    }
  };

  // ------------------ Handlers ------------------

  const handleAddCourse = async () => {
    if (!newCourse) return;
    try {
      await axios.post(
        "http://localhost:5000/api/courses",
        { name: newCourse },
        { headers: { Authorization: token } }
      );
      setNewCourse("");
      fetchCourses();
    } catch (err) {
      console.error("handleAddCourse error:", err);
      alert("Failed to add course");
    }
  };

  const handleAssignLecturer = async (courseId) => {
    const lecturerId = lecturerAssignments[courseId];
    if (!lecturerId) {
      alert("Select a lecturer");
      return;
    }
    try {
      await axios.put(
        `http://localhost:5000/api/courses/${courseId}/assign`,
        { lecturerId },
        { headers: { Authorization: token } }
      );
      alert("Lecturer assigned");
      fetchCourses();
    } catch (err) {
      console.error("handleAssignLecturer error:", err);
      alert("Failed to assign lecturer");
    }
  };

  const handleAddClass = async () => {
    if (!newClass) return;
    try {
      await axios.post(
        "http://localhost:5000/api/classes",
        { name: newClass },
        { headers: { Authorization: token } }
      );
      setNewClass("");
      fetchClasses();
    } catch (err) {
      console.error("handleAddClass error:", err);
      alert("Failed to add class");
    }
  };

  const handleAddLecture = async () => {
    if (!newLecture) return;
    try {
      await axios.post(
        "http://localhost:5000/api/lectures",
        { title: newLecture },
        { headers: { Authorization: token } }
      );
      setNewLecture("");
      fetchLectures();
    } catch (err) {
      console.error("handleAddLecture error:", err);
      alert("Failed to add lecture");
    }
  };

  const handleFeedback = async (id) => {
    if (role !== "prl") {
      alert("Not permitted");
      return;
    }
    const fb = feedbackMap[id];
    if (!fb) {
      alert("Enter feedback");
      return;
    }
    try {
      await axios.put(
        `http://localhost:5000/api/reports/feedback/${id}`,
        { feedback: fb },
        { headers: { Authorization: token } }
      );
      alert("Feedback added");
      fetchReports();
    } catch (err) {
      console.error("handleFeedback error:", err);
      alert("Failed to add feedback");
    }
  };

  const handleRate = async (id) => {
    const r = ratingsMap[id];
    if (r === undefined || r === "" || r < 1 || r > 5) {
      alert("Enter a rating 1–5");
      return;
    }
    try {
      // Assuming the backend route for rating is /api/rate (or you adjust to your backend)
      const res = await axios.post(
        "http://localhost:5000/api/rate",
        { report_id: id, rating: parseInt(r, 10) },
        { headers: { Authorization: token } }
      );
      alert("Rated successfully");
      fetchReports();
    } catch (err) {
      console.error("handleRate error:", err);
      alert("Failed to rate");
    }
  };

  const downloadExcel = async (id) => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/reports/download/${id}`,
        {
          headers: { Authorization: token },
          responseType: "blob",
        }
      );
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `report_${id}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("downloadExcel error:", err);
      alert("Download failed");
    }
  };

  const handleAddReport = async () => {
    // minimal validation
    if (
      !newReport.faculty_name ||
      !newReport.class_name ||
      !newReport.week_of_reporting ||
      !newReport.date_of_lecture ||
      !newReport.course_name
    ) {
      alert("Fill in required fields");
      return;
    }
    try {
      await axios.post(
        "http://localhost:5000/api/reports",
        newReport,
        { headers: { Authorization: token } }
      );
      alert("Report added");
      // Reset
      setNewReport({
        faculty_name: "",
        class_name: "",
        week_of_reporting: "",
        date_of_lecture: "",
        course_name: "",
        course_code: "",
        lecturer_name: "",
        actual_students: "",
        total_registered_students: "",
        venue: "",
        scheduled_time: "",
        topic_taught: "",
        learning_outcomes: "",
        recommendations: "",
      });
      fetchReports();
    } catch (err) {
      console.error("handleAddReport error:", err);
      alert("Failed to add report");
    }
  };

  // ------------------ Role-based tabs ------------------

  const roleTabs = {
    student: ["monitoring", "reports"],
    lecturer: ["classes", "reports", "monitoring"],
    prl: ["courses", "reports", "monitoring", "classes"],
    pl: ["courses", "reports", "monitoring", "classes", "lectures"],
  };

  // Fetch when tab changes
  useEffect(() => {
    if (activeTab === "reports") fetchReports();
    if (activeTab === "courses") fetchCourses();
    if (activeTab === "monitoring") fetchMonitoring();
    if (activeTab === "classes") fetchClasses();
    if (activeTab === "lectures") fetchLectures();
  }, [activeTab]);

  // Chart data
  const attendanceData = {
    labels: reports.map((r) => r.course_name || "–"),
    datasets: [
      {
        label: "Actual Students",
        data: reports.map((r) => r.actual_students ?? 0),
        backgroundColor: "rgba(75,192,192,0.6)",
      },
      {
        label: "Registered Students",
        data: reports.map((r) => r.total_registered_students ?? 0),
        backgroundColor: "rgba(153,102,255,0.6)",
      },
    ],
  };

  const ratingData = {
    labels: reports.map((r) => r.course_name || "–"),
    datasets: [
      {
        label: "Ratings",
        data: reports.map((r) => r.rating ?? 0),
        backgroundColor: "rgba(255,99,132,0.6)",
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: "top" },
      title: { display: true, text: "Attendance Overview" },
    },
  };

  // ------------------ Render ------------------
  return (
    <div className="mt-4">
      <h2>Dashboard — {role.toUpperCase()}</h2>

      {/* Tabs */}
      <div className="mb-4">
        {roleTabs[role]?.map((tab) => (
          <button
            key={tab}
            className={`btn btn-${
              activeTab === tab ? "primary" : "secondary"
            } mr-2`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Reports Tab */}
      {activeTab === "reports" && (
        <>
          {/* Lecturer: Add Report Form */}
          {role === "lecturer" && (
            <div className="card p-3 mb-3">
              <h5>Data Entry — Lecturer Reporting Form</h5>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Faculty Name *"
                  value={newReport.faculty_name}
                  onChange={(e) =>
                    setNewReport({ ...newReport, faculty_name: e.target.value })
                  }
                  className="form-control mb-2"
                />
                <input
                  type="text"
                  placeholder="Class Name *"
                  value={newReport.class_name}
                  onChange={(e) =>
                    setNewReport({ ...newReport, class_name: e.target.value })
                  }
                  className="form-control mb-2"
                />
                <input
                  type="text"
                  placeholder="Week of Reporting *"
                  value={newReport.week_of_reporting}
                  onChange={(e) =>
                    setNewReport({
                      ...newReport,
                      week_of_reporting: e.target.value,
                    })
                  }
                  className="form-control mb-2"
                />
                <input
                  type="date"
                  placeholder="Date of Lecture *"
                  value={newReport.date_of_lecture}
                  onChange={(e) =>
                    setNewReport({
                      ...newReport,
                      date_of_lecture: e.target.value,
                    })
                  }
                  className="form-control mb-2"
                />
                <input
                  type="text"
                  placeholder="Course Name *"
                  value={newReport.course_name}
                  onChange={(e) =>
                    setNewReport({ ...newReport, course_name: e.target.value })
                  }
                  className="form-control mb-2"
                />
                <input
                  type="text"
                  placeholder="Course Code"
                  value={newReport.course_code}
                  onChange={(e) =>
                    setNewReport({ ...newReport, course_code: e.target.value })
                  }
                  className="form-control mb-2"
                />
                <input
                  type="text"
                  placeholder="Lecturer’s Name"
                  value={newReport.lecturer_name}
                  onChange={(e) =>
                    setNewReport({
                      ...newReport,
                      lecturer_name: e.target.value,
                    })
                  }
                  className="form-control mb-2"
                />
                <input
                  type="number"
                  placeholder="Actual Students"
                  value={newReport.actual_students}
                  onChange={(e) =>
                    setNewReport({
                      ...newReport,
                      actual_students: e.target.value,
                    })
                  }
                  className="form-control mb-2"
                />
                <input
                  type="number"
                  placeholder="Total Registered Students"
                  value={newReport.total_registered_students}
                  onChange={(e) =>
                    setNewReport({
                      ...newReport,
                      total_registered_students: e.target.value,
                    })
                  }
                  className="form-control mb-2"
                />
                <input
                  type="text"
                  placeholder="Venue"
                  value={newReport.venue}
                  onChange={(e) =>
                    setNewReport({ ...newReport, venue: e.target.value })
                  }
                  className="form-control mb-2"
                />
                <input
                  type="text"
                  placeholder="Scheduled Time"
                  value={newReport.scheduled_time}
                  onChange={(e) =>
                    setNewReport({
                      ...newReport,
                      scheduled_time: e.target.value,
                    })
                  }
                  className="form-control mb-2"
                />
                <input
                  type="text"
                  placeholder="Topic Taught"
                  value={newReport.topic_taught}
                  onChange={(e) =>
                    setNewReport({
                      ...newReport,
                      topic_taught: e.target.value,
                    })
                  }
                  className="form-control mb-2"
                />
                <textarea
                  placeholder="Learning Outcomes"
                  value={newReport.learning_outcomes}
                  onChange={(e) =>
                    setNewReport({
                      ...newReport,
                      learning_outcomes: e.target.value,
                    })
                  }
                  className="form-control mb-2"
                />
                <textarea
                  placeholder="Recommendations"
                  value={newReport.recommendations}
                  onChange={(e) =>
                    setNewReport({
                      ...newReport,
                      recommendations: e.target.value,
                    })
                  }
                  className="form-control mb-2"
                />
                <button className="btn btn-success" onClick={handleAddReport}>
                  Submit Report
                </button>
              </div>
            </div>
          )}

          {/* Search */}
          <div className="mb-3">
            <input
              type="text"
              placeholder="Search by course or week..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-control d-inline-block w-25 mr-2"
            />
            <button
              onClick={() => fetchReports(searchQuery)}
              className="btn btn-info mr-2"
            >
              Search
            </button>
            <button
              onClick={() => {
                setSearchQuery("");
                fetchReports();
              }}
              className="btn btn-secondary"
            >
              Clear
            </button>
          </div>

          {/* Charts */}
          {reports.length > 0 && (
            <>
              <div style={{ height: "400px", margin: "20px 0" }}>
                <Bar data={attendanceData} options={chartOptions} />
              </div>
              <div style={{ height: "400px", margin: "20px 0" }}>
                <Bar
                  data={ratingData}
                  options={{
                    ...chartOptions,
                    plugins: {
                      ...chartOptions.plugins,
                      title: {
                        ...chartOptions.plugins.title,
                        text: "Rating Overview",
                      },
                    },
                  }}
                />
              </div>
            </>
          )}

          {/* Reports Table */}
          <table className="table table-striped">
            <thead>
              <tr>
                <th>ID</th>
                <th>Course</th>
                <th>Week</th>
                <th>Lecturer</th>
                <th>Feedback</th>
                <th>Rating</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center">
                    No reports found
                  </td>
                </tr>
              ) : (
                reports.map((report) => (
                  <tr key={report.id}>
                    <td>{report.id}</td>
                    <td>{report.course_name}</td>
                    <td>{report.week_of_reporting}</td>
                    <td>{report.lecturer_name}</td>
                    <td>{report.feedback || "None"}</td>
                    <td>
                      {report.rating !== undefined && report.rating !== null
                        ? `${report.rating}/5`
                        : "Not rated"}
                    </td>
                    <td>
                      <div className="d-flex flex-column">
                        {role === "prl" && (
                          <>
                            <input
                              type="text"
                              placeholder="Add feedback..."
                              className="mb-2"
                              value={feedbackMap[report.id] || ""}
                              onChange={(e) =>
                                setFeedbackMap({
                                  ...feedbackMap,
                                  [report.id]: e.target.value,
                                })
                              }
                            />
                            <button
                              className="btn btn-success btn-sm mb-2"
                              onClick={() => handleFeedback(report.id)}
                            >
                              Add Feedback
                            </button>
                          </>
                        )}
                        {["student", "lecturer", "prl", "pl"].includes(role) && (
                          <>
                            <input
                              type="number"
                              min="1"
                              max="5"
                              placeholder="Rate 1–5"
                              className="mb-2"
                              value={ratingsMap[report.id] ?? ""}
                              onChange={(e) =>
                                setRatingsMap({
                                  ...ratingsMap,
                                  [report.id]: e.target.value,
                                })
                              }
                            />
                            <button
                              className="btn btn-warning btn-sm mb-2"
                              onClick={() => handleRate(report.id)}
                            >
                              Rate
                            </button>
                          </>
                        )}
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => downloadExcel(report.id)}
                        >
                          Excel
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </>
      )}

      {/* Courses Tab */}
      {activeTab === "courses" && (
        <div>
          <h4>Manage Courses</h4>
          {role === "pl" && (
            <div className="mb-3">
              <input
                type="text"
                placeholder="New Course Name"
                value={newCourse}
                onChange={(e) => setNewCourse(e.target.value)}
                className="form-control d-inline-block w-50 mr-2"
              />
              <button className="btn btn-primary" onClick={handleAddCourse}>
                Add Course
              </button>
            </div>
          )}
          <table className="table table-bordered">
            <thead>
              <tr>
                <th>Name</th>
                {role === "pl" && <th>Assign Lecturer</th>}
              </tr>
            </thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  {role === "pl" && (
                    <td>
                      <div className="d-flex align-items-center">
                        <select
                          className="form-control d-inline-block w-50"
                          value={lecturerAssignments[c.id] || ""}
                          onChange={(e) =>
                            setLecturerAssignments({
                              ...lecturerAssignments,
                              [c.id]: e.target.value,
                            })
                          }
                        >
                          <option value="">Select Lecturer</option>
                          {/* TODO: replace with real lecturer list */}
                          <option value="1">Lecturer 1</option>
                          <option value="2">Lecturer 2</option>
                        </select>
                        <button
                          className="btn btn-success btn-sm ml-2"
                          onClick={() => handleAssignLecturer(c.id)}
                        >
                          Assign
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Monitoring Tab */}
      {activeTab === "monitoring" && (
        <div>
          <h4>Monitoring</h4>
          {monitoringData.length === 0 ? (
            <p>No monitoring data available.</p>
          ) : (
            <ul className="list-group">
              {monitoringData.map((item, idx) => (
                <li key={idx} className="list-group-item">
                  {/* You might want to format monitoring item, e.g.: */}
                  {item.course_name
                    ? `${item.course_name} — Week ${item.week_of_reporting}`
                    : item.description || JSON.stringify(item)}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Classes Tab */}
      {activeTab === "classes" && (
        <div>
          <h4>Manage Classes</h4>
          {["lecturer", "prl", "pl"].includes(role) && (
            <div className="mb-3">
              <input
                type="text"
                placeholder="New Class Name"
                value={newClass}
                onChange={(e) => setNewClass(e.target.value)}
                className="form-control d-inline-block w-50 mr-2"
              />
              <button className="btn btn-primary" onClick={handleAddClass}>
                Add Class
              </button>
            </div>
          )}
          <ul className="list-group">
            {classes.map((c) => (
              <li key={c.id} className="list-group-item">
                {c.name}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Lectures Tab */}
      {activeTab === "lectures" && role === "pl" && (
        <div>
          <h4>Manage Lectures</h4>
          <div className="mb-3">
            <input
              type="text"
              placeholder="Lecture Title"
              value={newLecture}
              onChange={(e) => setNewLecture(e.target.value)}
              className="form-control d-inline-block w-50 mr-2"
            />
            <button className="btn btn-primary" onClick={handleAddLecture}>
              Add Lecture
            </button>
          </div>
          <ul className="list-group">
            {lectures.map((l) => (
              <li key={l.id} className="list-group-item">
                {l.title}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
