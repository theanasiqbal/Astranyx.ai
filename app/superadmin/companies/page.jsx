"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { CreateCompanyModal } from "@/components/superadmin/create-company-modal";
import { CompanyTable } from "@/components/superadmin/company-table";
import { Plus } from "lucide-react";

export default function CompaniesPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [companies, setCompanies] = useState([]);
  const fetchCompanies = async () => {
    const res = await fetch("/api/companies");
    const data = await res.json();
    setCompanies(data);
  };
  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleDeleteCompany = (id) => {
    setCompanies(companies.filter((c) => c.id !== id));
  };

  return (
    <div className="p-8">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Companies</h1>
            <p className="text-muted-foreground">
              Manage all companies in your system
            </p>
          </div>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Create Company
          </Button>
        </div>

        <CreateCompanyModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          refetch={fetchCompanies}
        />

        <CompanyTable companies={companies} onDelete={handleDeleteCompany} />
      </div>
    </div>
  );
}
