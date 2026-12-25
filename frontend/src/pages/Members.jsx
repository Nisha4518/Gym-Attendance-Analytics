import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Plus, Pencil, Trash2 } from "lucide-react";
import Papa from "papaparse";
import API from "../services/api";


function Members() {

  // Sample member data
  const navigate = useNavigate();
  const [members, setMembers] = useState([]);
const [loading, setLoading] = useState(true);
  
  const [search, setSearch] = useState("");
  // Fetch members from MongoDB
const fetchMembers = async () => {
  try {
    const response = await API.get("/members");

    setMembers(response.data.members);

  } catch (error) {
    console.error("Error fetching members:", error);
    alert("Unable to fetch members from the database.");

  } finally {
    setLoading(false);
  }
};

// Fetch members when the page loads
useEffect(() => {
  fetchMembers();
}, []);

// Delete member from MongoDB
const handleDelete = async (id) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this member?"
  );

  if (!confirmDelete) return;

  try {
    await API.delete(`/members/${id}`);

    setMembers((previousMembers) =>
      previousMembers.filter((member) => member.id !== id)
    );

    alert("Member deleted successfully!");

  } catch (error) {
    console.error("Delete error:", error);

    alert(
      error.response?.data?.message ||
      "Unable to delete member."
    );
  }
};
  
  // Search members
  const filteredMembers = members
  .filter((member) =>
    member.name.toLowerCase().includes(search.toLowerCase()) ||
    member.id.toLowerCase().includes(search.toLowerCase())
  )
  .sort((a, b) => {
    const idA = Number(a.id.replace("GYM", ""));
    const idB = Number(b.id.replace("GYM", ""));

    return idA - idB;
  });
  

  const handleCSVImport = async (event) => {
  const file = event.target.files[0];

  if (!file) return;

  const formData = new FormData();
  formData.append("file", file);

  try {
    const response = await API.post("/members/import", formData, {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    });

    alert(
      `${response.data.importedCount} members imported successfully!\n` +
      `${response.data.skippedCount} duplicate or invalid records skipped.`
    );

    // Refresh members from MongoDB
    await fetchMembers();

  } catch (error) {
    console.error("CSV Import Error:", error);

    alert(
      error.response?.data?.message ||
      "Unable to import CSV file."
    );

  } finally {
    event.target.value = "";
  }
};


  return (
    <div className="p-8">
    {loading && (
  <p className="text-center text-slate-500 py-4">
    Loading members...
  </p>
)}

      {/* Page Heading */}
      <div className="flex items-center justify-between mb-8">

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Member Management
          </h1>

          <p className="text-slate-500 mt-2">
            Manage your gym members and membership details.
          </p>
        </div>

        <button
  onClick={() => navigate("/add-member")}
  className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
>
  <Plus size={20} />
  Add Member
</button>

<label className="flex items-center gap-2 bg-green-600 text-white px-5 py-3 rounded-lg cursor-pointer hover:bg-green-700">
  Import CSV

  <input
    type="file"
    accept=".csv"
    onChange={handleCSVImport}
    className="hidden"
  />
</label>


      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm mb-6">

        <div className="flex items-center gap-3 border border-slate-300 rounded-lg px-4 py-2">

          <Search size={20} className="text-slate-400" />

          <input
            type="text"
            placeholder="Search by member name or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full outline-none"
          />

        </div>

      </div>

      {/* Members Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">

        <table className="w-full text-left">

          <thead>
            <tr className="bg-slate-50 text-slate-500 text-sm">
              <th className="p-4">Member ID</th>
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Phone</th>
              <th className="p-4">Membership</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>

            {filteredMembers.map((member) => (

              <tr key={member.id} className="border-t border-slate-100">

                <td className="p-4 font-medium">
                  {member.id}
                </td>

                <td className="p-4">
                  {member.name}
                </td>

                <td className="p-4 text-slate-500">
                  {member.email}
                </td>

                <td className="p-4">
                  {member.phone}
                </td>

                <td className="p-4">

                  <span className={`px-3 py-1 rounded-full text-xs ${
                    member.membership === "Active"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}>
                    {member.membership}
                  </span>

                </td>

                <td className="p-4">

                  <div className="flex items-center gap-3">

                   <button
  onClick={() => navigate("/add-member", { state: { member } })}
  className="text-blue-600 hover:text-blue-800"
>
  <Pencil size={18} />
</button>
                    

                    <button
  onClick={() => handleDelete(member.id)}
  className="text-red-600 hover:text-red-800"
>
  <Trash2 size={18} />
</button>
                   
                  </div>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

        {filteredMembers.length === 0 && (
          <p className="text-center text-slate-500 py-8">
            No members found.
          </p>
        )}

      </div>

    </div>
  );
}

export default Members;