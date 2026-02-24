"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { api } from "@/lib/api";

interface AdminUsersListProps {
  users: any[];
}

export function AdminUsersList({ users }: AdminUsersListProps) {
  const { toast } = useToast();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const handleDeleteUser = async () => {
    if (!selectedUserId) return;

    setDeletingId(selectedUserId);
    try {
      const response = await api.delete(`/users/${selectedUserId}`);

      if (response.data.status === "success") {
        toast({
          title: "User deleted",
          description: "The user has been successfully deleted.",
        });
        // Refresh the page to update the list
        window.location.reload();
      }
    } catch (error: any) {
      console.error("Error deleting user:", error);
      toast({
        title: "Deletion failed",
        description:
          error.response?.data?.message ||
          "An error occurred while deleting the user.",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
      setIsDialogOpen(false);
    }
  };

  const openDeleteDialog = (userId: string) => {
    setSelectedUserId(userId);
    setIsDialogOpen(true);
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "ADMIN":
        return <Badge className="bg-purple-500">Admin</Badge>;
      case "DRIVER":
        return <Badge className="bg-blue-500">Driver</Badge>;
      case "PASSENGER":
        return <Badge className="bg-green-500">Passenger</Badge>;
      default:
        return <Badge variant="outline">{role}</Badge>;
    }
  };

  return (
    <div className="space-y-4">
      {users.map((user) => (
        <div
          key={user.id}
          className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
        >
          <div className="flex items-center gap-4">
            <Avatar>
              <AvatarImage src={user.profilePicture} alt={user.name} />
              <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-medium">{user.name}</h3>
                {getRoleBadge(user.role)}
              </div>
              <p className="text-sm text-muted-foreground">{user.email}</p>
              {user.phoneNumber && (
                <p className="text-xs text-muted-foreground">
                  {user.phoneNumber}
                </p>
              )}
            </div>
          </div>
        </div>
      ))}

      <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete User</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this user? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteUser}
              className="bg-red-500 hover:bg-red-600"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
