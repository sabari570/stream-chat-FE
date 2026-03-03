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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-[0_20px_60px_-30px_rgba(2,12,27,0.7)]">
        {/* --- Header --- */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-card-foreground">
            Start a Conversation
          </h2>
          <button
            onClick={onClose}
            className="text-muted-foreground transition hover:text-foreground"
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
            <p className="mt-6 text-center text-sm text-muted-foreground">
              Searching...
            </p>
          ) : users.length > 0 ? (
            users.map((user) => <UserSearchItem key={user.id} user={user} />)
          ) : searchTerm.length >= 2 ? (
            <p className="mt-6 text-center text-sm text-muted-foreground">
              No users found
            </p>
          ) : (
            <p className="mt-6 text-center text-sm text-muted-foreground">
              Start typing to search
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default StartConversationModal;
