"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

export function EditCompanyModal({ isOpen, onClose, refetch, editCompany }) {
  const [formData, setFormData] = useState({
    name: "",
    industry: "",
    email: "",
    phone: "",
    website: "",
    address: "",
    is_active: true,
  });

  const industries = [
    "Technology",
    "Finance",
    "Healthcare",
    "Retail",
    "Manufacturing",
    "Education",
    "Other",
  ];

  // Populate form when editCompany changes
  useEffect(() => {
    if (editCompany) {
      setFormData({
        name: editCompany.name || "",
        industry: editCompany.industry || "",
        email: editCompany.email || "",
        phone: editCompany.phone || "",
        website: editCompany.website || "",
        address: editCompany.address || "",
        is_active: editCompany.is_active ?? true,
      });
    }
  }, [editCompany]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    await fetch(`/api/companies?=${editCompany.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    // refetch();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Company</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {/* Company Name */}
          <div>
            <Label>Name</Label>
            <Input
              className="mt-2"
              placeholder="Enter company name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
            />
          </div>

          {/* Industry */}
          <div>
            <Label className="mb-2">Industry</Label>
            <Select
              value={formData.industry}
              onValueChange={(value) =>
                setFormData({ ...formData, industry: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select industry" />
              </SelectTrigger>
              <SelectContent>
                {industries.map((industry) => (
                  <SelectItem key={industry} value={industry}>
                    {industry}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Phone */}
          <div>
            <Label>Phone</Label>
            <Input
              className="mt-2"
              type="tel"
              placeholder="+1-555-0000"
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
            />
          </div>

          {/* Email */}
          <div>
            <Label>Email</Label>
            <Input
              className="mt-2"
              type="email"
              placeholder="company@example.com"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              required
            />
          </div>

          {/* Website */}
          <div>
            <Label>Website</Label>
            <Input
              className="mt-2"
              placeholder="www.example.com"
              value={formData.website}
              onChange={(e) =>
                setFormData({ ...formData, website: e.target.value })
              }
            />
          </div>

          {/* Address */}
          <div>
            <Label>Address</Label>
            <Input
              className="mt-2"
              placeholder="Enter full address"
              value={formData.address}
              onChange={(e) =>
                setFormData({ ...formData, address: e.target.value })
              }
            />
          </div>

          {/* Logo */}
          <div className="md:col-span-2">
            <Label>Logo (Optional)</Label>
            <Input className="mt-2" type="file" accept="image/*" />
          </div>

          {/* Active Status */}
          <div className="md:col-span-2 flex items-center justify-between">
            <Label htmlFor="edit-company-status">Active Status</Label>
            <Switch
              id="edit-company-status"
              checked={formData.is_active}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, is_active: checked })
              }
            />
          </div>

          {/* Actions */}
          <div className="md:col-span-2 flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              Update Company
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}