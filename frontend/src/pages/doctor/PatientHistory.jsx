import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import PrescriptionCard from '../../components/prescriptions/PrescriptionCard';
import LabReportCard from '../../components/lab-reports/LabReportCard';
import { patientService } from '../../services/patientService';
import { prescriptionService } from '../../services/prescriptionService';
import { labReportService } from '../../services/labReportService';
import { formatDate } from '../../utils/formatDate';
import {
  User,
  Heart,
  AlertTriangle,
  FileText,
  FlaskConical,
  Calendar,
  Stethoscope,
  ArrowLeft,
  Clock,
  MapPin,
  Phone,
} from 'lucide-react';

const PatientHistory = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const patientId = searchParams.get('patientId') || '';

  const [patient, setPatient] = useState(null);
  const [prescriptions, setPrescriptions] = useState([]);
  const [labReports, setLabReports] = useState([]);
  const [activeTab, setActiveTab] = useState('consultations'); // 'consultations', 'prescriptions', 'labs'
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadDetails = async () => {
      if (!patientId) return;
      try {
        setLoading(true);
        const [pat, rx, labs] = await Promise.allSettled([
          patientService.getPatientById(patientId),
          prescriptionService.getAllPrescriptions(),
          labReportService.getAllReports(),
        ]);
        if (pat.status === 'fulfilled') setPatient(pat.value);
        if (rx.status === 'fulfilled') setPrescriptions(rx.value || []);
        if (labs.status === 'fulfilled') setLabReports(labs.value || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadDetails();
  }, [patientId]);

  if (!patient) {
    return (
      <div className="card-clean p-8 bg-white text-center text-xs text-[#858A83]">
        Select a patient to view clinical history.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => navigate(-1)}>
          Back
        </Button>
        <PageHeader
          title={`Electronic Health Record: ${patient.name}`}
          badge={
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#E5EAE1] text-[#78927C]">
              {patient.id}
            </span>
          }
          actions={
            <Button
              variant="primary"
              size="sm"
              icon={Stethoscope}
              onClick={() => navigate(`/doctor/consultation?patientId=${patient.id}`)}
            >
              Start Consultation
            </Button>
          }
        />
      </div>

      {/* Patient Header Summary Profile Card */}
      <div className="card-clean p-6 bg-white">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-4 md:border-r border-[#E8E7DF] pr-4">
            <div className="w-16 h-16 rounded-2xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center font-bold text-2xl shrink-0">
              {patient.name.charAt(0)}
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#343A35] leading-tight">{patient.name}</h3>
              <p className="text-xs text-[#858A83] mt-0.5">
                {patient.age} years • {patient.gender}
              </p>
              <span className="inline-block text-[11px] font-semibold text-[#78927C] bg-[#F7F6F0] px-2 py-0.5 rounded mt-1 border border-[#E8E7DF]">
                Blood: {patient.bloodGroup}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-[#343A35] md:border-r border-[#E8E7DF] pr-4">
            <p className="flex items-center gap-2 text-[#858A83]">
              <Phone className="w-3.5 h-3.5" />
              <span className="text-[#343A35] font-medium">{patient.phone}</span>
            </p>
            <p className="flex items-start gap-2 text-[#858A83]">
              <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span className="text-[#343A35] leading-relaxed line-clamp-2">{patient.address}</span>
            </p>
            <p className="text-[11px] text-[#858A83]">Emergency: {patient.emergencyContact}</p>
          </div>

          <div className="space-y-2 text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#858A83] block">
                Chronic Diagnoses
              </span>
              <div className="flex flex-wrap gap-1 mt-1">
                {patient.chronicConditions?.map((c, i) => (
                  <span
                    key={i}
                    className="text-[11px] font-medium px-2 py-0.5 bg-[#E5EAE1] text-[#343A35] rounded-md"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#faeeee] border border-[#C87570]/30 text-xs text-[#C87570]">
            <div className="flex items-center gap-1.5 font-bold mb-1">
              <AlertTriangle className="w-4 h-4" />
              <span>Documented Allergies</span>
            </div>
            <p className="text-[11px] leading-relaxed text-[#9e4c47]">
              {patient.allergies?.join(', ') || 'No known allergies'}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-[#E8E7DF] flex items-center gap-6 text-sm font-medium">
        <button
          type="button"
          onClick={() => setActiveTab('consultations')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'consultations'
              ? 'border-[#78927C] text-[#78927C] font-semibold'
              : 'border-transparent text-[#858A83] hover:text-[#343A35]'
          }`}
        >
          <Stethoscope className="w-4 h-4" />
          <span>Consultation Timeline ({prescriptions.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('prescriptions')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'prescriptions'
              ? 'border-[#78927C] text-[#78927C] font-semibold'
              : 'border-transparent text-[#858A83] hover:text-[#343A35]'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>A4 Prescriptions ({prescriptions.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('labs')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'labs'
              ? 'border-[#78927C] text-[#78927C] font-semibold'
              : 'border-transparent text-[#858A83] hover:text-[#343A35]'
          }`}
        >
          <FlaskConical className="w-4 h-4" />
          <span>Diagnostic Reports ({labReports.length})</span>
        </button>
      </div>

      {/* Tab 1: Consultation Timeline */}
      {activeTab === 'consultations' && (
        <div className="space-y-4">
          {prescriptions.map((rx) => (
            <div key={rx.id} className="card-clean p-6 bg-white space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E8E7DF]">
                <div>
                  <span className="text-[11px] font-mono font-bold text-[#78927C]">
                    Visit Date: {formatDate(rx.date)}
                  </span>
                  <h4 className="text-base font-bold text-[#343A35] mt-0.5">{rx.diagnosis}</h4>
                  <p className="text-xs text-[#858A83]">Consulting Doctor: {rx.doctorName}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/doctor/prescriptions/a4?rxId=${rx.id}`)}
                >
                  View Full A4 Sheet
                </Button>
              </div>

              {/* Vitals summary */}
              {rx.vitals && (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 bg-[#F7F6F0] p-3 rounded-xl text-xs">
                  <div>
                    <span className="text-[10px] text-[#858A83] block">BP:</span>
                    <span className="font-semibold text-[#343A35]">{rx.vitals.bp}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#858A83] block">Pulse:</span>
                    <span className="font-semibold text-[#343A35]">{rx.vitals.pulse}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#858A83] block">SpO2:</span>
                    <span className="font-semibold text-[#343A35]">{rx.vitals.spo2}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#858A83] block">Weight:</span>
                    <span className="font-semibold text-[#343A35]">{rx.vitals.weight}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#858A83] block">Height:</span>
                    <span className="font-semibold text-[#343A35]">{rx.vitals.height}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#858A83] block">BMI:</span>
                    <span className="font-semibold text-[#343A35]">{rx.vitals.bmi}</span>
                  </div>
                </div>
              )}

              {/* Medicines prescribed */}
              <div>
                <p className="text-xs font-bold text-[#343A35] mb-2 uppercase tracking-wider">
                  Prescribed Regimen
                </p>
                <div className="space-y-1.5">
                  {rx.medicines?.map((med, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs p-2.5 rounded-lg border border-[#E8E7DF] bg-[#F7F6F0]/40"
                    >
                      <div>
                        <span className="font-semibold text-[#343A35]">{med.name}</span>
                        <span className="text-[#858A83] ml-2 text-[11px]">({med.composition})</span>
                      </div>
                      <div className="text-right">
                        <span className="font-medium text-[#78927C]">{med.dosage} • {med.frequency}</span>
                        <span className="text-[#858A83] ml-2 font-mono text-[11px]">[{med.duration}]</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Prescriptions Grid */}
      {activeTab === 'prescriptions' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {prescriptions.map((rx) => (
            <PrescriptionCard
              key={rx.id}
              prescription={rx}
              onView={(r) => navigate(`/doctor/prescriptions/a4?rxId=${r.id}`)}
              onPrint={(r) => navigate(`/doctor/prescriptions/a4?rxId=${r.id}&autoPrint=true`)}
            />
          ))}
        </div>
      )}

      {/* Tab 3: Lab Reports */}
      {activeTab === 'labs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {labReports.map((lab) => (
            <LabReportCard
              key={lab.id}
              report={lab}
              onView={(r) => alert(`Previewing lab PDF: ${r.reportTitle}`)}
              onDownload={(r) => alert(`Downloading lab PDF report: ${r.reportTitle}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PatientHistory;
