import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Stethoscope, Award, Building2, Mail, Phone, Save } from 'lucide-react';

const DoctorProfile = () => {
  const { currentUser, currentClinic } = useAuth();
  const [profile, setProfile] = useState({
    name: currentUser?.name || '',
    medicalRegistrationNumber: currentUser?.medicalRegistrationNumber || '',
    clinicName: currentClinic?.name || currentUser?.clinicName || '',
    specialization: currentUser?.specialization || '',
    clinicAddress: currentClinic?.address?.street || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const [docRes, clinicRes] = await Promise.all([
          api.get('/doctor/profile'),
          api.get('/doctor/clinic'),
        ]);
        const doc = docRes.data?.data;
        const clinic = clinicRes.data?.data;
        if (doc) {
          setProfile({
            name: doc.name || '',
            medicalRegistrationNumber: doc.medicalRegistrationNumber || '',
            clinicName: clinic?.name || '',
            specialization: doc.specialization || '',
            clinicAddress: clinic?.address?.street || '',
            email: doc.email || '',
            phone: doc.phone || '',
          });
        }
      } catch {
        // Retain currentUser state if profile endpoint unavailable
      }
    };
    loadProfile();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await api.patch('/doctor/profile', {
        name: profile.name,
        specialization: profile.specialization,
        phone: profile.phone,
      });
      toast.success('Doctor profile updated successfully!');
    } catch (err) {
      toast.error(err.message || 'Unable to update doctor profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Doctor Profile & Clinic Settings"
        description="Manage medical registrations, clinic address, and contact details."
      />

      <form onSubmit={handleSave} className="card-clean p-6 sm:p-8 bg-white space-y-6 max-w-3xl">
        <div className="flex items-center gap-4 pb-6 border-b border-[#E8E7DF]">
          <div className="w-16 h-16 rounded-2xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center font-bold text-2xl">
            {profile.name?.charAt(0) || 'D'}
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#343A35]">{profile.name || 'Doctor'}</h3>
            <p className="text-xs text-[#858A83]">{profile.specialization}</p>
            {profile.medicalRegistrationNumber && (
              <span className="text-[10px] font-mono font-bold text-[#78927C] bg-[#E5EAE1] px-2 py-0.5 rounded mt-1 inline-block">
                {profile.medicalRegistrationNumber}
              </span>
            )}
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
            value={profile.medicalRegistrationNumber}
            disabled
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Clinic Name"
            icon={Building2}
            value={profile.clinicName}
            disabled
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
          disabled
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Contact Email"
            icon={Mail}
            type="email"
            value={profile.email}
            disabled
          />
          <Input
            label="Phone"
            icon={Phone}
            value={profile.phone}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
            required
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
