import { useState } from "react";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCreateOrganization } from "@/features/chat/api/create-organization";
import { useNavigate } from "react-router";
import { useConfirmNavigation } from '@/providers/streaming';

interface CreateOrganizationDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateOrganizationDialog = ({
  isOpen,
  onClose,
}: CreateOrganizationDialogProps) => {
  const navigate = useNavigate();
  const confirmNavigation = useConfirmNavigation();
  const [formData, setFormData] = useState({
    organizationName: "",
    organizationDescription: "",
    workspaceName: "",
    workspaceDescription: "",
  });

  const createOrganization = useCreateOrganization({
    mutationConfig: {
      onSuccess: (data) => {
        toast.success("Organization created successfully!");
        console.log("Organization created:", data);
        onClose(); // Reset form and close dialog
        (async () => {
          const ok = await confirmNavigation();
          if (ok) navigate(`/o/${data.organization.id}/a/${data.account.id}`);
        })();
      },
      onError: (error) => {
        toast.error("Failed to create organization. Please try again.");
        console.error("Failed to create organization:", error);
      },
    },
  });

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Map form data to API schema
    const apiData = {
      name: formData.organizationName,
      description: formData.organizationDescription || null,
      account_name: formData.workspaceName || null,
      account_description: formData.workspaceDescription || null,
    };

    createOrganization.mutate(apiData);
  };

  const handleCancel = () => {
    // Prevent closing dialog during API request
    if (createOrganization.isPending) return;

    setFormData({
      organizationName: "",
      organizationDescription: "",
      workspaceName: "",
      workspaceDescription: "",
    });
    onClose();
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        // Prevent closing dialog during API request
        if (!open && createOrganization.isPending) return;
        if (!open) handleCancel();
      }}
    >
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create Organization</DialogTitle>
          <DialogDescription>
            Create a new organization and set up your first workspace.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="organizationName">Organization name</Label>
              <Input
                id="organizationName"
                placeholder="Enter organization name"
                value={formData.organizationName}
                onChange={(e) =>
                  handleInputChange("organizationName", e.target.value)
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="organizationDescription">
                Organization description
              </Label>
              <Textarea
                id="organizationDescription"
                placeholder="Enter organization description (optional)"
                value={formData.organizationDescription}
                onChange={(e) =>
                  handleInputChange("organizationDescription", e.target.value)
                }
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="workspaceName">Workspace name</Label>
              <Input
                id="workspaceName"
                placeholder="Main Workspace"
                value={formData.workspaceName}
                onChange={(e) =>
                  handleInputChange("workspaceName", e.target.value)
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="workspaceDescription">
                Workspace description
              </Label>
              <Textarea
                id="workspaceDescription"
                placeholder="Default Workspace for this organization"
                value={formData.workspaceDescription}
                onChange={(e) =>
                  handleInputChange("workspaceDescription", e.target.value)
                }
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={createOrganization.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createOrganization.isPending}>
              {createOrganization.isPending
                ? "Creating..."
                : "Create Organization"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
