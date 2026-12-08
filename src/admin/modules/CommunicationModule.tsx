import React, { useState } from 'react';
import { Send, Trash2, Lock, MessageSquare } from 'lucide-react';
import { AdminBootstrapData } from '../types';
import { adminApi } from '../api';
import { AdminCheckbox, AdminSelect } from '../components/AdminControls';

export interface CommunicationModuleProps {
  data: AdminBootstrapData;
  onUpdate: (next: AdminBootstrapData) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, msg: string) => void;
}

export const CommunicationModule: React.FC<CommunicationModuleProps> = ({
  data,
  onUpdate,
  onNotify,
}) => {
  const [clientId, setClientId] = useState('');
  const [projectId, setProjectId] = useState('');
  const [channel, setChannel] = useState('WhatsApp');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);

  const clientMap = new Map(data.clients.map((c) => [c.id, c.name]));
  const projectMap = new Map(data.projects.map((p) => [p.id, p.title]));

  const inputClass =
    'w-full bg-[#FBF8F1] border border-[#CBBFA9] focus:border-[#A64B2A] px-3 py-2 text-sm text-[#2B231D] rounded-xl outline-none';

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const next = await adminApi.createMessage({
        clientId,
        projectId,
        channel,
        subject,
        body,
        isInternalNote,
      });
      onUpdate(next);
      onNotify('success', isInternalNote ? 'Note Saved' : 'Message Logged', 'Recorded in Communication Centre.');
      setSubject('');
      setBody('');
    } catch (err) {
      onNotify('error', 'Failed', err instanceof Error ? err.message : 'Could not save entry.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Communication Centre</h1>
        <p className="font-editorial text-sm text-[#5E5146]">
          Centralize client conversations, project discussions, payment notices, and internal notes.
        </p>
      </div>

      <form onSubmit={handleSend} className="journal-sheet rounded-2xl p-6 border border-[#D8CCB8] space-y-4">
        <h2 className="font-serif text-lg font-bold text-[#2B231D]">Log Message or Internal Note</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <AdminSelect
            value={clientId}
            onChange={setClientId}
            ariaLabel="Client"
            options={[
              { value: '', label: 'Select Client (Optional)' },
              ...data.clients.map((c) => ({ value: c.id, label: c.name })),
            ]}
          />
          <AdminSelect
            value={projectId}
            onChange={setProjectId}
            ariaLabel="Project"
            options={[
              { value: '', label: 'Select Project (Optional)' },
              ...data.projects.map((p) => ({ value: p.id, label: p.title })),
            ]}
          />
          <AdminSelect
            value={channel}
            onChange={setChannel}
            ariaLabel="Channel"
            options={[
              { value: 'WhatsApp', label: 'WhatsApp' },
              { value: 'Email', label: 'Email (Gmail Sync Ready)' },
              { value: 'Call', label: 'Phone / Video Call' },
              { value: 'Payment Notice', label: 'Payment Notification' },
            ]}
          />
        </div>
        <input placeholder="Subject / Topic" value={subject} onChange={(e) => setSubject(e.target.value)} className={inputClass} />
        <textarea required rows={3} placeholder="Write message summary or internal note..." value={body} onChange={(e) => setBody(e.target.value)} className={inputClass} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <AdminCheckbox
            checked={isInternalNote}
            onChange={setIsInternalNote}
            label="Internal Studio Note"
            description="Hidden from client communication history"
          />
          <button type="submit" className="btn-workshop-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <Send className="w-3.5 h-3.5" />
            <span>Save Entry</span>
          </button>
        </div>
      </form>

      {data.messages.length === 0 ? (
        <div className="journal-sheet rounded-2xl p-10 text-center border border-[#D8CCB8]">
          <MessageSquare className="w-6 h-6 text-[#A64B2A] mx-auto mb-2" />
          <p className="font-serif text-lg font-bold text-[#2B231D]">No communication logs yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {data.messages.map((m) => (
            <div key={m.id} className="journal-sheet rounded-2xl p-4 border border-[#D8CCB8] space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded bg-[#EDE5D5] font-mono font-bold text-[#2B231D]">{m.channel}</span>
                  {m.isInternalNote && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F7EFE0] font-mono text-[10px] font-bold text-[#8A5A12]">
                      <Lock className="w-3 h-3" /> Internal Note
                    </span>
                  )}
                  {m.clientId && <span className="font-semibold text-[#2B231D]">{clientMap.get(m.clientId)}</span>}
                  {m.projectId && <span className="font-mono text-[#8A7B6D]">• {projectMap.get(m.projectId)}</span>}
                </div>
                <button
                  type="button"
                  onClick={async () => onUpdate(await adminApi.deleteMessage(m.id))}
                  className="text-[#863A1F] cursor-pointer"
                  aria-label="Delete message"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              {m.subject && <p className="font-serif font-bold text-sm text-[#2B231D]">{m.subject}</p>}
              <p className="text-xs text-[#5E5146] whitespace-pre-line">{m.body}</p>
              <p className="font-mono text-[10px] text-[#8A7B6D]">{new Date(m.createdAt).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
