import React, { useState } from "react";
import TextField from "../common/TextField";
import { useSearchUsers } from "../../hooks/useSearchUsers";
import UserSearchItem from "./UserSearchItem";

interface Props {
  onClose: () => void;
}

const StartConversationModal: React.FC<Props> = ({ onClose }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const { data, isLoading, isFetching } = useSearchUsers(searchTerm);
  const users = data?.users ?? [];

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-slate-900 w-full max-w-md rounded-2xl p-6 border border-slate-800 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.8)]">
        {/* --- Header --- */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-slate-100">
            Start a Conversation
          </h2>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-300 transition"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* --- Search Field --- */}
        <TextField
          label="Search users"
          name="search"
          placeholder="Type a username..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          helperText="Enter at least 2 characters to search"
        />

        {/* --- Search Results --- */}
        <div className="mt-4 max-h-64 overflow-y-auto">
          {isLoading || isFetching ? (
            <p className="text-sm text-slate-400 text-center mt-6">
              Searching...
            </p>
          ) : users.length > 0 ? (
            users.map((user) => <UserSearchItem key={user.id} user={user} />)
          ) : searchTerm.length >= 2 ? (
            <p className="text-sm text-slate-500 text-center mt-6">
              No users found
            </p>
          ) : (
            <p className="text-sm text-slate-500 text-center mt-6">
              Start typing to search
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default StartConversationModal;
