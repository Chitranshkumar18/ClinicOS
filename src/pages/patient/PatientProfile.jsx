import React, { useState } from 'react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import Input from '../../components/common/Input';
import Dropdown from '../../components/common/Dropdown';
import Button from '../../components/common/Button';
import { mockPatients } from '../../data/mockData';
import { User, Phone, Mail, MapPin, AlertTriangle, Save, Heart } from 'lucide-react';

const PatientProfile = () => {
  const [patient, setPatient] = useState(mockPatients[0]);
  const [loading, setLoading] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success('Patient emergency profile updated (Preview)!');
    }, 350);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Personal Health Profile"
        description="Review personal demographics, emergency numbers and documented medical allergies."
      />

      <form onSubmit={handleSave} className="card-clean p-6 sm:p-8 bg-white space-y-6 max-w-3xl">
        <div className="flex items-center gap-4 pb-6 border-b border-[#E8E7DF]">
          <div className="w-16 h-16 rounded-2xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center font-bold text-2xl">
            {patient.name.charAt(0)}
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#343A35]">{patient.name}</h3>
            <p className="text-xs text-[#858A83] font-mono">Patient Health ID: {patient.id}</p>
            <span className="text-[10px] font-semibold text-[#78927C] bg-[#E5EAE1] px-2 py-0.5 rounded mt-1 inline-block">
              Blood Group: {patient.bloodGroup}
            </span>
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
            onChange={(e) => setPatient({ ...patient, age: parseInt(e.target.value) || 0 })}
            required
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
            required
          />
        </div>

        <Input
          label="Residential Address"
          icon={MapPin}
          value={patient.address}
          onChange={(e) => setPatient({ ...patient, address: e.target.value })}
          required
        />

        <Input
          label="Emergency Contact (Name, Relation & Phone)"
          value={patient.emergencyContact}
          onChange={(e) => setPatient({ ...patient, emergencyContact: e.target.value })}
          required
        />

        <div className="p-4 rounded-xl bg-[#faeeee] border border-[#C87570]/30 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#C87570]">
            <AlertTriangle className="w-4 h-4" />
            <span>Documented Drug & Food Allergies</span>
          </div>
          <p className="text-xs text-[#9e4c47] leading-relaxed">
            {patient.allergies?.join(', ') || 'No known allergies documented.'}
          </p>
        </div>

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
