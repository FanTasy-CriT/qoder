import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useAddUserToOrganization } from "../api/add-user-to-dialog";

interface AddUserDialogProps {
  isOpen: boolean;
  onClose: () => void;
  organizationId: string;
}

export const AddUserDialog = ({
  isOpen,
  onClose,
  organizationId,
}: AddUserDialogProps) => {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [error, setError] = useState<string | null>(null);

  const addUserMutation = useAddUserToOrganization({
    mutationConfig: {
      onSuccess: () => {
        handleCancel(); // Reset form and close dialog on success
      },
      onError: (error) => {
        setError("Failed to add user. Please try again.");
        console.error("Failed to add user:", error);
      },
    },
  });

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError("Email is required");
      return;
    }

    if (!validateEmail(email.trim())) {
      setError("Please enter a valid email address");
      return;
    }

    if (!role) {
      setError("Role is required");
      return;
    }

    addUserMutation.mutate({
      data: {
        user_email: email.trim(),
        role: role,
      },
      params: {
        organizationId: organizationId,
      },
    });
  };

  const handleCancel = () => {
    setEmail("");
    setRole("");
    setError(null);
    onClose();
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    // Clear error when user starts typing
    if (error) {
      setError(null);
    }
  };

  const handleRoleChange = (value: string) => {
    setRole(value);
    // Clear error when user selects role
    if (error) {
      setError(null);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        // Prevent closing dialog during submission
        if (!open && addUserMutation.isPending) return;
        if (!open) handleCancel();
      }}
    >
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Add User to Organization</DialogTitle>
          <DialogDescription>
            Enter the email address and role of the user you want to add to this
            organization.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              type="email"
              placeholder="user@example.com"
              value={email}
              onChange={handleEmailChange}
              disabled={addUserMutation.isPending}
              className={error ? "border-red-500" : ""}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="role">Role</Label>
            <select
              id="role"
              value={role}
              onChange={(e) => handleRoleChange(e.target.value)}
              disabled={addUserMutation.isPending}
              className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                error ? "border-red-500" : ""
              }`}
            >
              <option value="">Select a role</option>
              <option value="admin">Admin</option>
              <option value="member">Member</option>
              <option value="viewer">Viewer</option>
            </select>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={addUserMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={addUserMutation.isPending || !email.trim() || !role}
            >
              {addUserMutation.isPending ? "Adding..." : "Add User"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
