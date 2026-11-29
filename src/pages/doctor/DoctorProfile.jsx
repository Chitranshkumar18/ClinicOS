import React, { useState } from 'react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { mockDoctors } from '../../data/mockData';
import {
  Stethoscope,
  Award,
  Building2,
  Mail,
  Phone,
  Clock,
  IndianRupee,
  Save,
} from 'lucide-react';

const DoctorProfile = () => {
  const [profile, setProfile] = useState(mockDoctors[0]);
  const [loading, setLoading] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success('Doctor credentials updated (Preview)!');
    }, 350);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Doctor Profile & Clinic Settings"
        description="Manage medical registrations, clinic address, OPD consultation timings and fees."
      />

      <form onSubmit={handleSave} className="card-clean p-6 sm:p-8 bg-white space-y-6 max-w-3xl">
        <div className="flex items-center gap-4 pb-6 border-b border-[#E8E7DF]">
          <div className="w-16 h-16 rounded-2xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center font-bold text-2xl">
            {profile.name.charAt(4)}
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#343A35]">{profile.name}</h3>
            <p className="text-xs text-[#858A83]">{profile.qualifications}</p>
            <span className="text-[10px] font-mono font-bold text-[#78927C] bg-[#E5EAE1] px-2 py-0.5 rounded mt-1 inline-block">
              {profile.regNo}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Doctor Full Name"
            icon={Stethoscope}
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            required
          />
          <Input
            label="Medical Registration No."
            icon={Award}
            value={profile.regNo}
            onChange={(e) => setProfile({ ...profile, regNo: e.target.value })}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Clinic Name"
            icon={Building2}
            value={profile.clinicName}
            onChange={(e) => setProfile({ ...profile, clinicName: e.target.value })}
            required
          />
          <Input
            label="Specialization"
            value={profile.specialization}
            onChange={(e) => setProfile({ ...profile, specialization: e.target.value })}
            required
          />
        </div>

        <Input
          label="Clinic Address"
          value={profile.clinicAddress}
          onChange={(e) => setProfile({ ...profile, clinicAddress: e.target.value })}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Consultation Fee (INR)"
            icon={IndianRupee}
            type="number"
            value={profile.consultationFee}
            onChange={(e) =>
              setProfile({ ...profile, consultationFee: parseInt(e.target.value) || 0 })
            }
            required
          />
          <Input
            label="Contact Email"
            icon={Mail}
            type="email"
            value={profile.email}
            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
            required
          />
          <Input
            label="Phone"
            icon={Phone}
            value={profile.phone}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#343A35] mb-1.5">
            Clinical Bio & Special Focus
          </label>
          <textarea
            rows={3}
            className="w-full rounded-lg bg-white border border-[#E8E7DF] p-3 text-sm text-[#343A35] focus:outline-none focus:border-[#78927C] focus:ring-1 focus:ring-[#78927C]"
            value={profile.bio}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
          />
        </div>

        <div className="pt-4 border-t border-[#E8E7DF] flex justify-end">
          <Button type="submit" variant="primary" size="md" loading={loading} icon={Save}>
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
};

export default DoctorProfile;
