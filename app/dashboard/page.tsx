"use client";
import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { QRCodeSVG } from 'qrcode.react';
import { Save, Download } from 'lucide-react';

export default function Dashboard() {
  const [loading, setLoading] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const [cardData, setCardData] = useState({
    id: '',
    name: 'Jane Doe',
    title: 'Senior Developer',
    company: 'Innovate Corp',
    email: 'jane@innovate.com',
    phone: '+1 234 567 890',
    website: 'https://google.com',
    theme: 'theme-modern',
    layout: 'layout-standard'
  });

  useEffect(() => {
    const fetchCard = async () => {
      const res: any = await supabase.auth.getUser();
      const user = res?.data?.user;
      if (user) {
        const { data, error } = await supabase
          .from('cards')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (data && !error) {
          setCardData(data as any);
        }
      }
    };
    fetchCard();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setCardData({ ...cardData, [e.target.name]: e.target.value });
  };

  const handleSaveCard = async () => {
    setLoading(true);
    const res: any = await supabase.auth.getUser();
    const user = res?.data?.user;
    if (!user) return;

    const payload = {
      user_id: user.id,
      name: cardData.name,
      title: cardData.title,
      company: cardData.company,
      email: cardData.email,
      phone: cardData.phone,
      website: cardData.website,
      theme: cardData.theme,
      layout: cardData.layout
    };

    let error;
    if (cardData.id) {
      ({ error } = await supabase.from('cards').update(payload).eq('id', cardData.id));
    } else {
      ({ error } = await supabase.from('cards').insert([payload]));
    }

    setLoading(false);
    if (!error) {
      alert("Card saved to database!");
      window.location.reload();
    } else {
      alert("Error saving: " + error.message);
    }
  };

  const handleDownloadPDF = async () => {
    if (typeof window !== 'undefined' && cardRef.current) {
      const html2pdf = (await import('html2pdf.js')).default;
      const opt: any = {
        margin: 0.2,
        filename: `${cardData.name.replace(/\s+/g, '_')}_Card.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 3 },
        jsPDF: { unit: 'in', format: 'card', orientation: 'landscape' }
      };
      html2pdf().set(opt).from(cardRef.current).save();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-6">
        <h3 className="text-lg font-semibold text-slate-800">Card Configuration</h3>
        <div className="space-y-4">
          <input type="text" name="name" value={cardData.name} onChange={handleInputChange} placeholder="Name" className="w-full p-2.5 border rounded-lg" />
          <input type="text" name="title" value={cardData.title} onChange={handleInputChange} placeholder="Job Title" className="w-full p-2.5 border rounded-lg" />
          <input type="text" name="company" value={cardData.company} onChange={handleInputChange} placeholder="Company" className="w-full p-2.5 border rounded-lg" />
          <input type="email" name="email" value={cardData.email} onChange={handleInputChange} placeholder="Email" className="w-full p-2.5 border rounded-lg" />
          <input type="text" name="phone" value={cardData.phone} onChange={handleInputChange} placeholder="Phone" className="w-full p-2.5 border rounded-lg" />
          <input type="text" name="website" value={cardData.website} onChange={handleInputChange} placeholder="Website Link" className="w-full p-2.5 border rounded-lg" />
          <div className="grid grid-cols-2 gap-4">
            <select name="theme" value={cardData.theme} onChange={handleInputChange} className="p-2.5 border rounded-lg">
              <option value="theme-modern">Dark Mode</option>
              <option value="theme-minimal">Light Mode</option>
              <option value="theme-sunset">Sunset Orange</option>
            </select>
            <select name="layout" value={cardData.layout} onChange={handleInputChange} className="p-2.5 border rounded-lg">
              <option value="layout-standard">Standard Layout</option>
              <option value="layout-centered">Centered Layout</option>
            </select>
          </div>
        </div>
        <div className="flex gap-4 pt-4">
          <button onClick={handleSaveCard} disabled={loading} className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-blue-700 transition cursor-pointer">
            <Save size={16} /> {loading ? "Saving..." : "Save to Database"}
          </button>
          <button onClick={handleDownloadPDF} className="flex-1 bg-slate-800 text-white py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-slate-900 transition cursor-pointer">
            <Download size={16} /> Export PDF
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center bg-slate-200/50 rounded-2xl p-6 border-2 border-dashed border-slate-300">
        <div ref={cardRef} className={`w-[400px] h-[230px] rounded-xl p-6 shadow-xl relative overflow-hidden flex transition-all ${
          cardData.theme === 'theme-modern' ? 'bg-slate-950 text-white' : 
          cardData.theme === 'theme-minimal' ? 'bg-white text-slate-900 border border-slate-200' : 
          'bg-gradient-to-br from-amber-600 to-red-600 text-white'
        } ${cardData.layout === 'layout-centered' ? 'flex-col justify-between items-center text-center' : 'justify-between'}`}>
          <div className="flex flex-col justify-between h-full">
            <div>
              <h4 className="text-xl font-bold">{cardData.name}</h4>
              <p className="text-sm opacity-90 text-blue-400">{cardData.title}</p>
              <p className="text-xs opacity-75">{cardData.company}</p>
            </div>
            <div className="text-xs space-y-1 opacity-80">
              <p>📧 {cardData.email}</p>
              <p>📞 {cardData.phone}</p>
            </div>
          </div>
          <div className="flex flex-col items-end justify-between h-full">
            <div className="bg-white p-1 rounded">
              <QRCodeSVG value={cardData.website || "https://google.com"} size={64} />
            </div>
            <span className="text-[10px] tracking-wider opacity-50">SCAN ME</span>
          </div>
        </div>
      </div>
    </div>
  );
}
