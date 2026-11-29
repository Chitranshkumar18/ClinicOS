import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ServerCrash, RotateCw, Home } from 'lucide-react';
import Button from '../../components/common/Button';

const ServerError = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F7F6F0] flex items-center justify-center p-6">
      <div className="card-clean p-8 sm:p-12 text-center max-w-md bg-white">
        <div className="w-16 h-16 rounded-2xl bg-[#fbf4e8] text-[#D5A75D] flex items-center justify-center mx-auto mb-4">
          <ServerCrash className="w-8 h-8" />
        </div>
        <span className="text-xs font-mono font-bold text-[#D5A75D] tracking-widest uppercase">
          Server Error (500)
        </span>
        <h2 className="text-2xl font-bold text-[#343A35] mt-1">System Temporary Issue</h2>
        <p className="text-xs sm:text-sm text-[#858A83] mt-2 leading-relaxed">
          The clinical data service encountered a temporary error. Please retry or contact clinic IT support.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            icon={RotateCw}
            onClick={() => window.location.reload()}
            className="w-full sm:w-auto"
          >
            Refresh Page
          </Button>
          <Button variant="primary" size="sm" icon={Home} onClick={() => navigate('/')} className="w-full sm:w-auto">
            Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ServerError;
