"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { CreateUserModal } from "@/components/superadmin/create-user-modal";
import { UserTable } from "@/components/superadmin/user-table";
import { Plus } from "lucide-react";

export default function AdminUsersPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [appUser, setAppUser] = useState(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = localStorage.getItem("app_user");
    if (stored) setAppUser(JSON.parse(stored));
  }, []);

  const fetchUsers = async () => {
    if (!appUser?.organization_id) return;
    const res = await fetch(`/api/users/${appUser.organization_id}`);
    const data = await res.json();
    setUsers(data);
  };

  useEffect(() => {
    if (!appUser?.organization_id) return;
    fetchUsers();
  }, [appUser]);

  const handleDeleteUser = async (id) => {
    await fetch(`/api/users?id=${id}`, {
      method: "DELETE",
    });
    setUsers(users.filter((u) => u.id !== id));
  };

  // Don't render until user is loaded
  if (!appUser) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="p-8">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Users</h1>
            <p className="text-muted-foreground">
              Manage all users in your system
            </p>
          </div>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Create User
          </Button>
        </div>

        <CreateUserModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          refetch={fetchUsers}
          user={appUser}
        />

        <UserTable
          users={users}
          onDelete={handleDeleteUser}
          currentUser={appUser}
          refetch={fetchUsers}
        />
      </div>
    </div>
  );
}
