import { useEffect, useState } from "react";
import { toast } from "sonner";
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
import { useQueryClient } from "@tanstack/react-query";
import { useGetUserOrganization } from "@/features/chat/api/get-user-organization";
import { useUpdateOrganization } from "@/features/chat/api/update-organization";
import { resolveAxiosError } from "@/utils/resolve-error";

interface RenameOrganizationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  organizationId: string;
}

export const RenameOrganizationDialog = ({
  isOpen,
  onClose,
  organizationId,
}: RenameOrganizationDialogProps) => {
  const queryClient = useQueryClient();
  const { data: organization } = useGetUserOrganization({
    queryParams: { organizationId },
  });

  const [name, setName] = useState("");

  useEffect(() => {
    if (isOpen && organization?.name) {
      setName(organization.name);
    }
  }, [isOpen, organization?.name]);

  const updateOrganization = useUpdateOrganization({
    mutationConfig: {
      onSuccess: () => {
        toast.success("Organization renamed successfully");
        // Invalidate both the specific organization and the list
        queryClient.invalidateQueries({ queryKey: ["organization", organizationId] });
        queryClient.invalidateQueries({ queryKey: ["organization"] });
        handleClose();
      },
      onError: (error) => {
        // Surface server-side validation (e.g., uniqueness)
        const message =
          resolveAxiosError(error) ||
          "Failed to rename organization. Please try again.";
        toast.error(message);
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextName = name.trim();
    if (!nextName) {
      toast.error("Organization name cannot be empty.");
      return;
    }
    if (organization?.name && nextName === organization.name) {
      toast.message("Organization name unchanged.");
      handleClose();
      return;
    }
    updateOrganization.mutate({
      organizationId,
      data: { name: nextName },
    });
  };

  const handleClose = () => {
    if (updateOrganization.isPending) return;
    onClose();
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Rename Organization</DialogTitle>
            <DialogDescription>
              Update the display name for this organization.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <label htmlFor="organizationName" className="text-sm font-medium">
                New organization name
              </label>
              <Input
                id="organizationName"
                placeholder="Enter new organization name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={updateOrganization.isPending}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={updateOrganization.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updateOrganization.isPending}>
              {updateOrganization.isPending ? "Renaming..." : "Rename"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
