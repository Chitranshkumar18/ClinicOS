import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import Button from '../../components/common/Button';

const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F7F6F0] flex items-center justify-center p-6">
      <div className="card-clean p-8 sm:p-12 text-center max-w-md bg-white">
        <div className="w-16 h-16 rounded-2xl bg-[#faeeee] text-[#C87570] flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <span className="text-xs font-mono font-bold text-[#C87570] tracking-widest uppercase">
          Access Denied
        </span>
        <h2 className="text-2xl font-bold text-[#343A35] mt-1">Unauthorized Portal Access</h2>
        <p className="text-xs sm:text-sm text-[#858A83] mt-2 leading-relaxed">
          Your current role permissions do not allow modifying clinical diagnoses or sensitive records in this section.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <Button variant="outline" size="sm" icon={ArrowLeft} onClick={() => navigate(-1)} className="w-full sm:w-auto">
            Return Back
          </Button>
          <Button variant="primary" size="sm" icon={Home} onClick={() => navigate('/')} className="w-full sm:w-auto">
            Homepage
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;
