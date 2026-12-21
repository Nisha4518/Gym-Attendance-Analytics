import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../services/api";


function AddMember() {

  
  const navigate = useNavigate();
const location = useLocation();

const editingMember = location.state?.member;

const [formData, setFormData] = useState({
  name: editingMember?.name || "",
  email: editingMember?.email || "",
  phone: editingMember?.phone || "",
  startDate: editingMember?.startDate || "",
  endDate: editingMember?.endDate || "",
  membership: editingMember?.membership || "Active"
});  


  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    if (editingMember) {
      // Update existing member in MongoDB
      await API.put(`/members/${editingMember.id}`, formData);

      alert("Member updated successfully!");
    } else {
      // Generate a new member ID
      const response = await API.get("/members");

      const existingMembers = response.data.members || [];

      let newIdNumber = 1;

      while (
        existingMembers.some(
          (member) =>
            member.id === `GYM${String(newIdNumber).padStart(3, "0")}`
        )
      ) {
        newIdNumber++;
      }

      const newMember = {
        ...formData,
        id: `GYM${String(newIdNumber).padStart(3, "0")}`
      };

      // Save new member in MongoDB
      await API.post("/members", newMember);

      alert("Member added successfully!");
    }

    navigate("/members");

  } catch (error) {
    console.error("Member save error:", error);

    alert(
      error.response?.data?.message ||
      "Unable to save member. Please try again."
    );
  }
};

  return (
    <div className="p-8">

      <h1 className="text-2xl font-bold text-slate-800 mb-2">
        Add New Member
      </h1>

      <p className="text-slate-500 mb-8">
        Register a new gym member.
      </p>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-xl shadow-sm max-w-3xl"
      >

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          <div>
            <label className="block mb-2 font-medium">
              Member Name
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter member name"
              required
              className="w-full border border-slate-300 rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Email Address
            </label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter email"
              required
              className="w-full border border-slate-300 rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Phone Number
            </label>

            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter phone number"
              required
              className="w-full border border-slate-300 rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Membership Status
            </label>

            <select
              name="membership"
              value={formData.membership}
              onChange={handleChange}
              className="w-full border border-slate-300 rounded-lg p-3"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Membership Start Date
            </label>

            <input
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              required
              className="w-full border border-slate-300 rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Membership End Date
            </label>

            <input
              type="date"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
              required
              className="w-full border border-slate-300 rounded-lg p-3"
            />
          </div>

        </div>

        <div className="flex gap-4 mt-8">

<button
  type="submit"
  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
>
  {editingMember ? "Update Member" : "Add Member"}
</button>
         

          <button
            type="button"
            onClick={() => navigate("/members")}
            className="bg-slate-200 text-slate-700 px-6 py-3 rounded-lg"
          >
            Cancel
          </button>

        </div>

      </form>

    </div>
  );
}

export default AddMember;