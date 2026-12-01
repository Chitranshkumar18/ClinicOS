import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import Input from '../../components/common/Input';
import Dropdown from '../../components/common/Dropdown';
import Button from '../../components/common/Button';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { User, Phone, Mail, MapPin, Save } from 'lucide-react';

const PatientProfile = () => {
  const { currentUser } = useAuth();
  const [patient, setPatient] = useState({
    patientId: currentUser?.patientId || '',
    name: currentUser?.name || '',
    age: currentUser?.age || '',
    gender: currentUser?.gender || 'Male',
    phone: currentUser?.phone || '',
    email: currentUser?.email || '',
    bloodGroup: currentUser?.bloodGroup || '',
    address: currentUser?.address?.street || '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await api.get('/patient/profile');
        const p = res.data?.data;
        if (p) {
          setPatient({
            patientId: p.patientId || '',
            name: p.name || '',
            age: p.age ?? '',
            gender: p.gender || 'Male',
            phone: p.phone || '',
            email: p.email || '',
            bloodGroup: p.bloodGroup || '',
            address: p.address?.street || '',
          });
        }
      } catch {
        // Keep authenticated user summary
      }
    };
    loadProfile();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await api.patch('/patient/profile', {
        name: patient.name,
        age: patient.age ? Number(patient.age) : undefined,
        gender: patient.gender,
        phone: patient.phone,
        email: patient.email,
        bloodGroup: patient.bloodGroup || undefined,
        address: patient.address ? { street: patient.address } : undefined,
      });
      toast.success('Patient profile updated successfully!');
    } catch (err) {
      toast.error(err.message || 'Unable to update patient profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Personal Health Profile"
        description="Review and update your personal demographics and contact information."
      />

      <form onSubmit={handleSave} className="card-clean p-6 sm:p-8 bg-white space-y-6 max-w-3xl">
        <div className="flex items-center gap-4 pb-6 border-b border-[#E8E7DF]">
          <div className="w-16 h-16 rounded-2xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center font-bold text-2xl">
            {patient.name?.charAt(0) || 'P'}
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#343A35]">{patient.name || 'Patient'}</h3>
            {patient.patientId && (
              <p className="text-xs text-[#858A83] font-mono">
                Patient Health ID: {patient.patientId}
              </p>
            )}
            {patient.bloodGroup && (
              <span className="text-[10px] font-semibold text-[#78927C] bg-[#E5EAE1] px-2 py-0.5 rounded mt-1 inline-block">
                Blood Group: {patient.bloodGroup}
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Full Name"
            icon={User}
            value={patient.name}
            onChange={(e) => setPatient({ ...patient, name: e.target.value })}
            required
          />
          <Input
            label="Age (Years)"
            type="number"
            value={patient.age}
            onChange={(e) => setPatient({ ...patient, age: e.target.value })}
          />
          <Dropdown
            label="Gender"
            options={['Male', 'Female', 'Other']}
            value={patient.gender}
            onChange={(e) => setPatient({ ...patient, gender: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Mobile Phone"
            icon={Phone}
            value={patient.phone}
            onChange={(e) => setPatient({ ...patient, phone: e.target.value })}
            required
          />
          <Input
            label="Email Address"
            icon={Mail}
            type="email"
            value={patient.email}
            onChange={(e) => setPatient({ ...patient, email: e.target.value })}
          />
        </div>

        <Input
          label="Residential Address"
          icon={MapPin}
          value={patient.address}
          onChange={(e) => setPatient({ ...patient, address: e.target.value })}
        />

        <div className="pt-4 border-t border-[#E8E7DF] flex justify-end">
          <Button type="submit" variant="primary" size="md" loading={loading} icon={Save}>
            Save Profile Updates
          </Button>
        </div>
      </form>
    </div>
  );
};

export default PatientProfile;
