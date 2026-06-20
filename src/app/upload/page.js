// Upload Utility Bill Page for EcoSphere AI
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  UploadCloud, 
  FileText, 
  Check, 
  AlertCircle, 
  Sparkles,
  Edit2,
  Trash2,
  ListFilter,
  DollarSign,
  Zap,
  Flame,
  ArrowRight
} from 'lucide-react';
import { useAppState } from '../../context/AppState';
import { scanReceiptOrBill } from '../../utils/geminiService';
import GlassCard from '../../components/GlassCard';

export default function UploadBill() {
  const router = useRouter();
  const { profile, uploadedBills, geminiKey, addScannedBill, triggerCelebration } = useAppState();

  const [mounted, setMounted] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  
  // Scanned results for validation card
  const [scanResult, setScanResult] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (!profile.isOnboarded) {
      router.push('/onboarding');
    } else {
      setMounted(true);
    }
  }, [profile.isOnboarded, router]);

  if (!mounted) return null;

  // Handle Drag Events
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Run bill parsing
  const processFile = async (fileName, fileType) => {
    setScanning(true);
    setScanResult(null);
    setSelectedFile({ name: fileName });

    // Simulate scanning animation (2.5 seconds)
    await new Promise((resolve) => setTimeout(resolve, 2500));

    try {
      // In this sandbox, we parse based on text keywords/filenames
      const result = await scanReceiptOrBill('', '', fileName, geminiKey);
      setScanResult(result);
    } catch (e) {
      console.error(e);
    } finally {
      setScanning(false);
    }
  };

  // Drop File handler
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      processFile(file.name, file.type);
    }
  };

  // Standard File Selector input handler
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      processFile(file.name, file.type);
    }
  };

  // Pre-configured mock uploads for quick demo testing
  const handleSampleClick = (sampleType) => {
    if (sampleType === 'electricity') {
      processFile('ElectricityBill_May_2026.pdf', 'application/pdf');
    } else if (sampleType === 'gas') {
      processFile('GasUtility_June_Statement.png', 'image/png');
    } else if (sampleType === 'receipt') {
      processFile('Shell_Fuel_Food_Receipt.jpg', 'image/jpeg');
    }
  };

  // Save parsed statement
  const handleSaveBill = () => {
    if (!scanResult) return;
    
    addScannedBill({
      id: `bill_${Date.now()}`,
      dateScanned: new Date().toISOString().split('T')[0],
      fileName: selectedFile.name,
      ...scanResult
    });

    triggerCelebration();
    setScanResult(null);
    setSelectedFile(null);
  };

  return (
    <div className="space-y-8 py-6">
      
      {/* Title Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <UploadCloud className="h-8 w-8 text-brand-emerald" /> Scan Utility Bills & Receipts
        </h1>
        <p className="text-sm text-slate-400 mt-1">Upload billing statements or fuel invoices. AI will extract quantities to update carbon metrics.</p>
      </div>

      {/* Main Grid: Upload Dropzone left, Editable review card right */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        
        {/* Left Side: Upload Dropzone & Quick Samples */}
        <div className="lg:col-span-7 space-y-4">
          <GlassCard className="h-fit flex flex-col justify-between">
            
            {/* Drag & Drop Zone */}
            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`relative border-2 border-dashed rounded-xl p-8 text-center flex flex-col items-center justify-center transition-all ${
                dragActive ? 'border-brand-emerald bg-brand-emerald/5 scale-[0.99]' : 'border-white/10 hover:border-brand-emerald/30 bg-white/2'
              }`}
            >
              {/* Scan Overlay Line effect */}
              {scanning && (
                <div className="absolute inset-0 bg-brand-dark/20 pointer-events-none rounded-xl overflow-hidden">
                  <motion.div 
                    className="w-full h-1 bg-gradient-to-r from-transparent via-brand-emerald to-transparent shadow-[0_0_15px_rgba(16,185,129,0.8)]"
                    initial={{ y: 0 }}
                    animate={{ y: [0, 240, 0] }}
                    transition={{ repeat: Infinity, duration: 2.2, ease: "linear" }}
                  />
                </div>
              )}

              <input
                type="file"
                id="file-upload"
                onChange={handleFileChange}
                disabled={scanning}
                className="hidden"
              />

              <div className="h-12 w-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 mb-4 mx-auto">
                <UploadCloud className={`h-6 w-6 ${scanning ? 'animate-bounce text-brand-emerald' : ''}`} />
              </div>

              {scanning ? (
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-white flex items-center justify-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-brand-sky animate-spin" /> Scanning with Gemini OCR...
                  </h3>
                  <p className="text-xs text-slate-400">Extracting energy consumption, costs, and dates...</p>
                </div>
              ) : (
                <div className="space-y-1">
                  <label htmlFor="file-upload" className="text-sm font-bold text-white hover:text-brand-emerald cursor-pointer underline">
                    Click to select file
                  </label>
                  <span className="text-sm text-slate-400"> or drag and drop here</span>
                  <p className="text-[10px] text-slate-500 mt-2">Supports JPG, PNG, or PDF formats</p>
                </div>
              )}
            </div>

            {/* Quick Demo Samples */}
            <div className="mt-6 pt-4 border-t border-white/5">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-3">
                Quick Demo Scanner Samples
              </span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleSampleClick('electricity')}
                  disabled={scanning}
                  className="flex flex-col items-center justify-center p-3 bg-white/5 border border-white/10 hover:border-brand-sky/30 rounded-xl text-center transition cursor-pointer"
                >
                  <Zap className="h-5 w-5 text-brand-sky mb-1" />
                  <span className="text-[10px] font-bold text-white">Electricity Bill</span>
                  <span className="text-[9px] text-slate-500 mt-0.5">Electric kWh</span>
                </button>

                <button
                  onClick={() => handleSampleClick('gas')}
                  disabled={scanning}
                  className="flex flex-col items-center justify-center p-3 bg-white/5 border border-white/10 hover:border-brand-emerald/30 rounded-xl text-center transition cursor-pointer"
                >
                  <Flame className="h-5 w-5 text-brand-emerald mb-1" />
                  <span className="text-[10px] font-bold text-white">Gas Utility</span>
                  <span className="text-[9px] text-slate-500 mt-0.5">Heating Therms</span>
                </button>

                <button
                  onClick={() => handleSampleClick('receipt')}
                  disabled={scanning}
                  className="flex flex-col items-center justify-center p-3 bg-white/5 border border-white/10 hover:border-yellow-500/30 rounded-xl text-center transition cursor-pointer"
                >
                  <FileText className="h-5 w-5 text-yellow-500 mb-1" />
                  <span className="text-[10px] font-bold text-white">Grocery/Fuel</span>
                  <span className="text-[9px] text-slate-500 mt-0.5">Purchased items</span>
                </button>
              </div>
            </div>

          </GlassCard>
        </div>

        {/* Right Side: Editable Review Card */}
        <div className="lg:col-span-5">
          {scanResult ? (
            <GlassCard className="border-brand-emerald/30 shadow-xl shadow-brand-emerald/5 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Check className="h-4.5 w-4.5 text-brand-emerald" /> Review Parsed Information
                </h3>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="text-xs text-brand-sky hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Edit2 className="h-3 w-3" /> {isEditing ? 'Cancel Edit' : 'Edit Fields'}
                </button>
              </div>

              {/* Editable Fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Utility Type
                  </label>
                  {isEditing ? (
                    <select
                      value={scanResult.utilityType}
                      onChange={(e) => setScanResult({ ...scanResult, utilityType: e.target.value })}
                      className="w-full glass-input px-3 py-2 text-xs"
                    >
                      <option value="electricity">Electricity</option>
                      <option value="gas">Natural Gas</option>
                      <option value="receipt">Grocery / Fuel Receipt</option>
                    </select>
                  ) : (
                    <div className="text-sm font-bold text-white capitalize flex items-center gap-2">
                      {scanResult.utilityType === 'electricity' && <Zap className="h-4 w-4 text-brand-sky" />}
                      {scanResult.utilityType === 'gas' && <Flame className="h-4 w-4 text-brand-emerald" />}
                      {scanResult.utilityType === 'receipt' && <FileText className="h-4 w-4 text-yellow-500" />}
                      <span>{scanResult.utilityType}</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Billing Amount (USD)
                    </label>
                    {isEditing ? (
                      <input
                        type="number"
                        value={scanResult.cost}
                        onChange={(e) => setScanResult({ ...scanResult, cost: Number(e.target.value) })}
                        className="w-full glass-input px-3 py-2 text-xs"
                      />
                    ) : (
                      <div className="text-base font-bold text-white flex items-center">
                        <DollarSign className="h-4 w-4 text-brand-emerald shrink-0" />
                        <span>{scanResult.cost.toFixed(2)}</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Consumption Quantity
                    </label>
                    {isEditing ? (
                      <input
                        type="number"
                        value={scanResult.consumption}
                        onChange={(e) => setScanResult({ ...scanResult, consumption: Number(e.target.value) })}
                        className="w-full glass-input px-3 py-2 text-xs"
                      />
                    ) : (
                      <div className="text-sm font-bold text-white">
                        {scanResult.consumption} {scanResult.utilityType === 'electricity' ? 'kWh' : scanResult.utilityType === 'gas' ? 'Therms' : 'Units'}
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Statement Billing Period
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={scanResult.billingPeriod}
                      onChange={(e) => setScanResult({ ...scanResult, billingPeriod: e.target.value })}
                      className="w-full glass-input px-3 py-2 text-xs"
                    />
                  ) : (
                    <div className="text-xs text-slate-300">
                      {scanResult.billingPeriod}
                    </div>
                  )}
                </div>

                <div className="p-3 bg-brand-emerald/10 border border-brand-emerald/20 rounded-lg text-xs text-brand-emerald">
                  {scanResult.description}
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    onClick={() => {
                      setScanResult(null);
                      setSelectedFile(null);
                    }}
                    className="px-4 py-2 border border-white/10 rounded-xl text-xs font-semibold hover:bg-white/5 text-slate-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveBill}
                    className="px-5 py-2 bg-brand-emerald hover:bg-brand-emerald/90 text-white rounded-xl text-xs font-bold shadow-lg shadow-brand-emerald/20 cursor-pointer flex items-center gap-1.5"
                  >
                    Confirm & Update Dashboard <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </GlassCard>
          ) : (
            <div className="h-full rounded-2xl bg-white/2 border border-white/5 border-dashed p-8 flex flex-col items-center justify-center text-center text-slate-500">
              <AlertCircle className="h-10 w-10 mb-2 text-slate-500" />
              <span className="text-sm font-semibold text-white">Review Portal</span>
              <p className="text-xs max-w-[200px] mt-1 leading-relaxed">
                Scan or choose a statement. Parsed variables will populate here for edit and verification.
              </p>
            </div>
          )}
        </div>

      </div>

      {/* Scanned Statements Table Feed */}
      <GlassCard>
        <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
          <div>
            <h3 className="text-base font-bold text-white">Upload Activity Log</h3>
            <p className="text-xs text-slate-400">Previous statements uploaded and applied</p>
          </div>
        </div>

        {uploadedBills.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-slate-400 font-bold uppercase tracking-wider">
                  <th className="pb-3 pr-4">File Name</th>
                  <th className="pb-3 px-4">Utility Type</th>
                  <th className="pb-3 px-4 text-right">Bill Cost</th>
                  <th className="pb-3 px-4 text-right">Consumption</th>
                  <th className="pb-3 pl-4 text-right">Date Scanned</th>
                </tr>
              </thead>
              <tbody>
                {uploadedBills.map((bill, idx) => (
                  <tr key={bill.id || idx} className="border-b border-white/5 hover:bg-white/2 transition">
                    <td className="py-3.5 pr-4 text-white font-medium truncate max-w-[180px]">{bill.fileName}</td>
                    <td className="py-3.5 px-4 text-slate-300 capitalize">
                      <span className="inline-flex items-center gap-1.5">
                        {bill.utilityType === 'electricity' && <span className="h-1.5 w-1.5 rounded-full bg-brand-sky" />}
                        {bill.utilityType === 'gas' && <span className="h-1.5 w-1.5 rounded-full bg-brand-emerald" />}
                        {bill.utilityType === 'receipt' && <span className="h-1.5 w-1.5 rounded-full bg-yellow-500" />}
                        <span>{bill.utilityType}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right text-white font-bold">${bill.cost.toFixed(2)}</td>
                    <td className="py-3.5 px-4 text-right text-slate-300">{bill.consumption} {bill.utilityType === 'electricity' ? 'kWh' : bill.utilityType === 'gas' ? 'Therms' : 'Units'}</td>
                    <td className="py-3.5 pl-4 text-right text-slate-500">{bill.dateScanned}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-slate-500">
            No document scanning activity logged yet.
          </div>
        )}
      </GlassCard>

    </div>
  );
}
