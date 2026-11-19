import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Plus, 
  Trash2, 
  ShieldCheck, 
  KeyRound, 
  Check, 
  ChefHat, 
  HandPlatter,
  Lock,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { 
  getStaffList, 
  saveStaffList,
  generateAdminWaiterCode,
  getAdminWaiterCode 
} from '../utils/tableOrderingService';

export default function StaffManager() {
  const [staff, setStaff] = useState([]);
  const [waiterPasscode, setWaiterPasscode] = useState('1122');
  const [copied, setCopied] = useState(false);
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('waiter');
  const [pin, setPin] = useState('');

  useEffect(() => {
    getStaffList().then(setStaff);
    getAdminWaiterCode().then(setWaiterPasscode);
  }, []);

  const handleGenerateNewWaiterCode = async () => {
    const newCode = await generateAdminWaiterCode();
    setWaiterPasscode(newCode);
    const updated = await getStaffList();
    setStaff(updated);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(waiterPasscode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    if (!username.trim() || !name.trim() || pin.length < 4) {
      alert("Please provide valid username, name, and 4-digit PIN.");
      return;
    }

    if (staff.some(s => s.username.toLowerCase() === username.trim().toLowerCase())) {
      alert("Username already exists.");
      return;
    }

    const newMember = {
      id: `staff-${Date.now()}`,
      username: username.trim().toLowerCase(),
      name: name.trim(),
      role,
      pin: pin.trim()
    };

    const updated = [...staff, newMember];
    setStaff(updated);
    await saveStaffList(updated);

    setUsername('');
    setName('');
    setPin('');
  };

  const handleDeleteStaff = async (staffId) => {
    if (!window.confirm("Remove this staff account?")) return;
    const updated = staff.filter(s => s.id !== staffId);
    setStaff(updated);
    await saveStaffList(updated);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#232A3D]">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-serif text-[#FFF1D0] flex items-center gap-2">
            <Users className="w-6 h-6 text-[#2F5BFF]" />
            <span>Staff Management (Waiters & Kitchen)</span>
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Create and manage access credentials for Floor Waiters (<code className="text-[#2F5BFF]">/waiter</code>) and Kitchen Display (<code className="text-amber-400">/kitchen</code>).
          </p>
        </div>
      </div>

      {/* Admin Master One-Time Waiter Passcode Card */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#131826] border-2 border-[#2F5BFF] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg shadow-[#2F5BFF]/15">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-[#2F5BFF]/20 border border-[#2F5BFF]/40 text-[#2F5BFF] flex items-center justify-center flex-shrink-0">
            <KeyRound className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#2F5BFF] bg-[#2F5BFF]/15 px-2 py-0.5 rounded">
              Active Waiter Passcode
            </span>
            <h3 className="text-base font-bold text-white mt-1">
              Admin-Generated One-Time Code for All Waiters
            </h3>
            <p className="text-xs text-zinc-400">
              Waiters enter this 4-digit code to log into <code className="text-[#2F5BFF]">/waiter</code>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="py-2 px-4 rounded-xl bg-[#0B0E17] border border-[#232A3D] font-mono text-2xl sm:text-3xl font-black text-amber-300 tracking-widest">
            {waiterPasscode}
          </div>
          <button
            type="button"
            onClick={handleCopyCode}
            className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold transition-all cursor-pointer"
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={handleGenerateNewWaiterCode}
            className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#2F5BFF] to-[#1E40AF] text-white text-xs font-black shadow-md flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Generate New Code</span>
          </button>
        </div>
      </div>

      {/* Add Staff Member Form */}
      <form onSubmit={handleAddStaff} className="p-4 sm:p-5 rounded-2xl bg-[#131826] border border-[#232A3D] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 items-end">
        <div>
          <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
            Full Name
          </label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. Ramesh Patel"
            className="w-full px-3 py-2 rounded-xl bg-[#0B0E17] border border-[#232A3D] text-white text-sm focus:outline-none focus:border-[#2F5BFF]"
            required
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
            Username
          </label>
          <input
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="e.g. waiter1"
            className="w-full px-3 py-2 rounded-xl bg-[#0B0E17] border border-[#232A3D] text-white text-sm focus:outline-none focus:border-[#2F5BFF]"
            required
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
            Role
          </label>
          <select
            value={role}
            onChange={e => setRole(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#0B0E17] border border-[#232A3D] text-white text-sm focus:outline-none focus:border-[#2F5BFF]"
          >
            <option value="waiter">Floor Waiter (/waiter)</option>
            <option value="kitchen">Kitchen Staff (/kitchen)</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
            4-Digit Quick PIN
          </label>
          <input
            type="password"
            maxLength={6}
            value={pin}
            onChange={e => setPin(e.target.value)}
            placeholder="e.g. 1122"
            className="w-full px-3 py-2 rounded-xl bg-[#0B0E17] border border-[#232A3D] text-white text-sm font-mono focus:outline-none focus:border-[#2F5BFF]"
            required
          />
        </div>

        <div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#2F5BFF] to-[#1E40AF] text-white font-bold text-xs sm:text-sm shadow-md active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Staff</span>
          </button>
        </div>
      </form>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {staff.map((s) => (
          <div
            key={s.id}
            className="p-4 rounded-2xl bg-[#131826] border border-[#232A3D] flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                s.role === 'waiter' 
                  ? 'bg-[#2F5BFF]/15 border border-[#2F5BFF]/30 text-[#2F5BFF]' 
                  : 'bg-amber-500/15 border border-amber-500/30 text-amber-400'
              }`}>
                {s.role === 'waiter' ? <HandPlatter className="w-5 h-5" /> : <ChefHat className="w-5 h-5" />}
              </div>

              <div>
                <h4 className="font-bold text-sm text-white">{s.name}</h4>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="font-mono text-xs text-zinc-400">@{s.username}</span>
                  <span className="text-[10px] text-zinc-500">•</span>
                  <span className="font-mono text-[11px] text-zinc-500">PIN: ••••</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => handleDeleteStaff(s.id)}
              className="p-2 text-rose-400/80 hover:text-rose-300 hover:bg-rose-950/30 rounded-lg transition-colors cursor-pointer"
              title="Remove staff account"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
