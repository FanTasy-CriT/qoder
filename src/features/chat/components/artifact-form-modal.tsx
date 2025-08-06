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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateArtifact } from "../api/create-artifact";
import { useUpdateArtifact } from "../api/update-artifact";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Artifact } from "@/types/models";
import { useEffect } from "react";
import { useParams } from "react-router";

const artifactFormSchema = z.object({
  type: z.string().min(1, "Type is required"),
  title: z.string().min(1, "Title is required"),
  body: z.string().min(1, "Body is required"),
});

type ArtifactFormData = z.infer<typeof artifactFormSchema>;

interface ArtifactFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  accountId?: string;
  artifact?: (Artifact & { id: string }) | null;
  mode: "create" | "edit";
  isOrganizationScoped?: boolean;
}

const ARTIFACT_TYPES = [
  { value: "company_profile", label: "Company Profile" },
  { value: "competitive_analysis", label: "Competitive Analysis" },
  { value: "industry_insights", label: "Industry Insights" },
  { value: "market_research", label: "Market Research" },
  { value: "stakeholder_research", label: "Stakeholder Research" },
  { value: "customer_profile", label: "Customer Profile" },
  { value: "meeting_prep", label: "Meeting Preparation" },
  { value: "sales_strategy", label: "Sales Strategy" },
  { value: "meeting_notes", label: "Meeting Notes" },
  { value: "research_summary", label: "Research Summary" },
  { value: "project_documentation", label: "Project Documentation" },
  { value: "other", label: "Other" },
];

export const ArtifactFormModal = ({
  isOpen,
  onClose,
  accountId,
  artifact,
  mode,
  isOrganizationScoped = false,
}: ArtifactFormModalProps) => {
  const { organizationId } = useParams();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ArtifactFormData>({
    resolver: zodResolver(artifactFormSchema),
    defaultValues: {
      type: "",
      title: "",
      body: "",
    },
  });

  const createArtifact = useCreateArtifact({
    mutationConfig: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["artifacts"] });
        queryClient.invalidateQueries({ queryKey: ["organization-artifacts"] });
        toast.success("Memory created successfully!");
        onClose();
        reset();
      },
      onError: () => {
        toast.error("Failed to create memory. Please try again.");
      },
    },
  });

  const updateArtifact = useUpdateArtifact({
    mutationConfig: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["artifacts"] });
        queryClient.invalidateQueries({ queryKey: ["organization-artifacts"] });
        toast.success("Memory updated successfully!");
        onClose();
      },
      onError: () => {
        toast.error("Failed to update memory. Please try again.");
      },
    },
  });

  // Reset form when modal opens/closes or artifact changes
  useEffect(() => {
    if (isOpen && mode === "edit" && artifact) {
      reset({
        type: artifact.type,
        title: artifact.title,
        body: artifact.body,
      });
    } else if (isOpen && mode === "create") {
      reset({
        type: "",
        title: "",
        body: "",
      });
    }
  }, [isOpen, mode, artifact, reset]);

  const onSubmit = (data: ArtifactFormData) => {
    if (mode === "create") {
      const createData: any = {
        ...data,
        origin_type: "User",
        is_parent: false,
        organization_id: organizationId, // Always pass organization_id
      };

      if (isOrganizationScoped) {
        createData.is_organization_scoped = true;
      } else {
        createData.account_id = accountId;
      }

      createArtifact.mutate(createData);
    } else if (mode === "edit" && artifact) {
      updateArtifact.mutate({
        artifactId: artifact.id,
        ...data,
        origin_type: artifact.origin_type, // Pass existing origin_type
        account_id: accountId, // Always pass account_id when updating
      });
    }
  };

  const selectedType = watch("type");

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Create New Memory" : "Edit Memory"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Create a new memory to store important insights and context for future reference."
              : "Update your memory with new information or corrections."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-between"
                  type="button"
                >
                  {selectedType
                    ? ARTIFACT_TYPES.find((type) => type.value === selectedType)
                        ?.label
                    : "Select memory type..."}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-full">
                {ARTIFACT_TYPES.map((type) => (
                  <DropdownMenuItem
                    key={type.value}
                    onClick={() => setValue("type", type.value)}
                  >
                    {type.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            {errors.type && (
              <p className="text-sm text-red-500">{errors.type.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              placeholder="Enter a descriptive title..."
              {...register("title")}
            />
            {errors.title && (
              <p className="text-sm text-red-500">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="body">Content</Label>
            <Textarea
              id="body"
              placeholder="Enter the memory content, insights, findings, or notes..."
              rows={8}
              {...register("body")}
              className="resize-none"
            />
            {errors.body && (
              <p className="text-sm text-red-500">{errors.body.message}</p>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? mode === "create"
                  ? "Creating..."
                  : "Updating..."
                : mode === "create"
                ? "Create Memory"
                : "Update Memory"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
