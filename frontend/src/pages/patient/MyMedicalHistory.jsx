import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import { prescriptionService } from '../../services/prescriptionService';
import { labReportService } from '../../services/labReportService';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/formatDate';
import { FileText } from 'lucide-react';

const MyMedicalHistory = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [prescriptions, setPrescriptions] = useState([]);
  const [labReports, setLabReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [rx, labs] = await Promise.allSettled([
          prescriptionService.getPatientPrescriptions(),
          labReportService.getPatientReports(),
        ]);
        if (rx.status === 'fulfilled') setPrescriptions(rx.value || []);
        if (labs.status === 'fulfilled') setLabReports(labs.value || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Medical History & Records"
        description="Comprehensive timeline of your OPD clinical consultations, past diagnoses and diagnostic reports."
      />

      <div className="card-clean p-6 bg-white flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-[#343A35]">
            {currentUser?.name || 'Patient'}{' '}
            {currentUser?.patientId ? `• Health Passport (${currentUser.patientId})` : ''}
          </h3>
          <p className="text-xs text-[#858A83] mt-0.5">
            {prescriptions.length} prescriptions • {labReports.length} lab reports
          </p>
        </div>
        <span className="text-xs font-mono font-bold text-[#78927C] bg-[#E5EAE1] px-3 py-1 rounded-full">
          {prescriptions.length} Visits Recorded
        </span>
      </div>

      {/* Timeline List */}
      <div className="space-y-4">
        {prescriptions.map((rx) => (
          <div key={rx.id} className="card-clean p-6 bg-white space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E8E7DF]">
              <div>
                <span className="text-xs font-mono font-bold text-[#78927C]">
                  Visit: {formatDate(rx.date)}
                </span>
                <h4 className="text-base font-bold text-[#343A35] mt-0.5">{rx.diagnosis}</h4>
                <p className="text-xs text-[#858A83]">
                  Consultant: {rx.doctorName} • {rx.clinicName}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                icon={FileText}
                onClick={() => navigate(`/doctor/prescriptions/a4?rxId=${rx.id}`)}
              >
                View A4 Prescription
              </Button>
            </div>

            {/* Vitals */}
            {rx.vitals && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F7F6F0] p-3 rounded-xl text-xs">
                <div>
                  <span className="text-[10px] text-[#858A83] block">Blood Pressure:</span>
                  <span className="font-semibold text-[#343A35]">{rx.vitals.bp}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#858A83] block">Pulse:</span>
                  <span className="font-semibold text-[#343A35]">{rx.vitals.pulse}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#858A83] block">Weight:</span>
                  <span className="font-semibold text-[#343A35]">{rx.vitals.weight}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#858A83] block">SpO2:</span>
                  <span className="font-semibold text-[#343A35]">{rx.vitals.spo2}</span>
                </div>
              </div>
            )}

            {/* Prescribed Medicines Summary */}
            <div>
              <p className="text-xs font-bold text-[#343A35] mb-2 uppercase tracking-wider">
                Prescribed Formulations
              </p>
              <div className="space-y-1.5">
                {rx.medicines?.map((med, i) => (
                  <div
                    key={i}
                    className="flex justify-between items-center text-xs p-2 rounded-lg bg-[#F7F6F0]/60 border border-[#E8E7DF]"
                  >
                    <span className="font-medium text-[#343A35]">
                      {med.name} ({med.composition})
                    </span>
                    <span className="text-[#78927C] font-semibold">
                      {med.dosage} • {med.frequency}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyMedicalHistory;
