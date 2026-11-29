import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import Button from '../../components/common/Button';
import { patientService } from '../../services/patientService';
import { prescriptionService } from '../../services/prescriptionService';
import { formatDate } from '../../utils/formatDate';
import {
  Lock,
  Search,
  User,
  Calendar,
  FileText,
  ShieldCheck,
  AlertTriangle,
  Clock,
} from 'lucide-react';

const ReceptionistPatientHistory = () => {
  const [searchParams] = useSearchParams();
  const initialId = searchParams.get('patientId') || 'PAT-4081';

  const [searchId, setSearchId] = useState(initialId);
  const [patient, setPatient] = useState(null);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchRecord = async (idToSearch) => {
    try {
      setLoading(true);
      const pat = await patientService.getPatientById(idToSearch);
      setPatient(pat);
      if (pat) {
        const rx = await prescriptionService.getPatientPrescriptions(pat.id);
        setPrescriptions(rx);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecord(searchId);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchId.trim()) {
      fetchRecord(searchId.trim());
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Patient Record Lookup (Read-Only)"
        description="Verify registered patient demographics and previous consultation dates for front office service."
        badge={
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#fbf4e8] text-[#9a7332] border border-[#D5A75D]/40 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" /> Read-Only Mode
          </span>
        }
      />

      {/* Safety Notice Card */}
      <div className="card-clean p-4 bg-[#F7F6F0] border border-[#E8E7DF] flex items-center gap-3 text-xs text-[#858A83]">
        <ShieldCheck className="w-5 h-5 text-[#78927C] shrink-0" />
        <span>
          <strong>Clinical Boundary Enforced:</strong> Front desk personnel are authorized for
          verification and inquiry lookup only. Clinical diagnoses, medical notes, and prescriptions cannot be edited.
        </span>
      </div>

      {/* Search by Patient ID Bar */}
      <form onSubmit={handleSearchSubmit} className="card-clean p-4 bg-white flex items-center gap-3">
        <SearchBar
          value={searchId}
          onChange={setSearchId}
          placeholder="Enter Patient ID (e.g. PAT-4081, PAT-4082)..."
          className="flex-1"
        />
        <Button type="submit" variant="primary" size="md" icon={Search} loading={loading}>
          Search Patient ID
        </Button>
      </form>

      {patient ? (
        <div className="space-y-6">
          {/* Patient Card */}
          <div className="card-clean p-6 bg-white">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center font-bold text-xl">
                  {patient.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#343A35]">{patient.name}</h3>
                  <p className="text-xs text-[#858A83] font-mono">{patient.id}</p>
                  <p className="text-xs text-[#858A83] mt-0.5">
                    {patient.age}y / {patient.gender} • Blood: {patient.bloodGroup}
                  </p>
                </div>
              </div>

              <div className="text-xs text-[#858A83] space-y-1">
                <p>
                  Phone: <span className="font-semibold text-[#343A35]">{patient.phone}</span>
                </p>
                <p>
                  Email: <span className="font-semibold text-[#343A35]">{patient.email}</span>
                </p>
                <p className="truncate">
                  Address: <span className="text-[#343A35]">{patient.address}</span>
                </p>
              </div>

              <div className="text-xs text-[#858A83] space-y-1">
                <p>
                  Emergency Contact:{' '}
                  <span className="font-semibold text-[#343A35]">{patient.emergencyContact}</span>
                </p>
                <p>
                  Total Visits: <span className="font-semibold text-[#78927C]">{patient.totalVisits}</span>
                </p>
                <p>
                  Last Visit:{' '}
                  <span className="font-semibold text-[#343A35]">{formatDate(patient.lastVisit)}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Past Consultations (Read-Only) */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#858A83]">
              Consultation & Visit Log (Read-Only)
            </h3>

            {prescriptions.map((rx) => (
              <div key={rx.id} className="card-clean p-5 bg-white space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#E8E7DF]">
                  <div>
                    <span className="text-xs font-mono font-bold text-[#78927C]">
                      {rx.prescriptionNumber}
                    </span>
                    <h4 className="text-sm font-bold text-[#343A35] mt-0.5">{rx.diagnosis}</h4>
                    <p className="text-xs text-[#858A83]">
                      Consulting Doctor: {rx.doctorName} • {formatDate(rx.date)}
                    </p>
                  </div>
                  <span className="text-[10px] uppercase font-bold text-[#858A83] bg-[#F7F6F0] px-2 py-1 rounded border border-[#E8E7DF]">
                    Signed & Verified
                  </span>
                </div>

                <div className="text-xs">
                  <span className="text-[10px] uppercase font-bold text-[#858A83] block mb-1">
                    Dispensed Medicines
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {rx.medicines?.map((med, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded bg-[#E5EAE1] text-[#343A35] text-[11px] font-medium"
                      >
                        {med.name} ({med.dosage} - {med.duration})
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="card-clean p-12 text-center bg-white text-[#858A83]">
          <User className="w-10 h-10 mx-auto text-[#858A83]/50 mb-2" />
          <p className="text-sm font-semibold text-[#343A35]">Patient Not Found</p>
          <p className="text-xs mt-1">Please enter a valid Patient ID to lookup records.</p>
        </div>
      )}
    </div>
  );
};

export default ReceptionistPatientHistory;
