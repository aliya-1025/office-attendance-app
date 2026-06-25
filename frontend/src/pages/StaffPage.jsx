import { useState, useEffect, useCallback } from 'react'
import { UserPlus, Search, Pencil, Trash2, Users } from 'lucide-react'
import { api } from '../utils/api'
import { useToast } from '../context/ToastContext'
import AppShell from '../components/layout/AppShell'
import { Card, Badge, Button, Modal, Input, Select, Alert, EmptyState, Skeleton } from '../components/ui/index'
import './StaffPage.css'

function StaffForm({ staff, onSubmit, onCancel }) {
  const isEdit = Boolean(staff)
  const [form, setForm] = useState({ full_name:staff?.full_name||'', email:staff?.email||'', password:'', department:staff?.department||'', employee_code:staff?.employee_code||'', is_active:staff?.is_active??true })
  const [error, setError] = useState(''); const [loading, setLoading] = useState(false)
  const set = k => e => setForm(f=>({...f,[k]:e.target.value}))
  async function handleSubmit(e) {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      if (isEdit) {
        const p = {full_name:form.full_name, department:form.department||null, employee_code:form.employee_code||null, is_active:form.is_active}
        if (form.password) p.new_password = form.password
        await onSubmit(p)
      } else await onSubmit({full_name:form.full_name,email:form.email,password:form.password,department:form.department||null,employee_code:form.employee_code||null})
    } catch(err) { setError(err.message||'Something went wrong.'); setLoading(false) }
  }
  return (
    <form onSubmit={handleSubmit} style={{display:'flex',flexDirection:'column',gap:16}}>
      {error && <Alert tone="error">{error}</Alert>}
      <Input label="Full Name" value={form.full_name} onChange={set('full_name')} required/>
      <Input label="Email" type="email" value={form.email} onChange={set('email')} required disabled={isEdit} hint={isEdit?'Email cannot be changed.':undefined}/>
      <Input label={isEdit?'New Password (optional)':'Password'} type="password" value={form.password} onChange={set('password')} required={!isEdit} hint={isEdit?'Leave blank to keep current.':'Min 6 characters.'}/>
      <Input label="Department (optional)" value={form.department} onChange={set('department')} placeholder="e.g. Sales"/>
      <Input label="Employee Code (optional)" value={form.employee_code} onChange={set('employee_code')} placeholder="E001"/>
      {isEdit && <Select label="Status" value={form.is_active?'active':'inactive'} onChange={e=>setForm(f=>({...f,is_active:e.target.value==='active'}))}><option value="active">Active</option><option value="inactive">Inactive</option></Select>}
      <div style={{display:'flex',gap:10,marginTop:4}}>
        <Button type="button" variant="secondary" fullWidth onClick={onCancel}>Cancel</Button>
        <Button type="submit" fullWidth loading={loading}>{isEdit?'Save':'Add Staff'}</Button>
      </div>
    </form>
  )
}

export default function StaffPage() {
  const { toast } = useToast()
  const [staff, setStaff] = useState([]); const [loading, setLoading] = useState(true)
  const [q, setQ] = useState(''); const [modal, setModal] = useState(null); const [del, setDel] = useState(null)

  const load = useCallback(async () => { setLoading(true); try { setStaff(await api.listStaff()) } catch(e) { toast({type:'error',message:e.message}) } finally { setLoading(false) } }, [toast])
  useEffect(() => { load() }, [load])

  const filtered = staff.filter(s => s.full_name.toLowerCase().includes(q.toLowerCase()) || (s.email||'').toLowerCase().includes(q.toLowerCase()))

  async function handleCreate(p) { await api.createStaff(p); toast({type:'success',message:'Staff added!'}); setModal(null); load() }
  async function handleUpdate(p) { await api.updateStaff(modal.id,p); toast({type:'success',message:'Updated!'}); setModal(null); load() }
  async function handleDelete() { try { await api.deleteStaff(del.id); toast({type:'success',message:`${del.full_name} removed.`}); setDel(null); load() } catch(e) { toast({type:'error',message:e.message}); setDel(null) } }

  return (
    <AppShell title="Staff" subtitle={`${staff.filter(s=>s.is_active).length} active members`}>
      <div className="staff-page fade-up">
        <div className="staff-header">
          <div className="staff-search-wrap"><Search size={15} className="staff-search-icon"/><input className="staff-search" placeholder="Search staff…" value={q} onChange={e=>setQ(e.target.value)}/></div>
          <Button icon={UserPlus} onClick={()=>setModal('add')}>Add Staff</Button>
        </div>

        {loading ? (
          <div className="staff-grid">{Array(6).fill(0).map((_,i)=><div key={i} className="oa-card" style={{padding:20}}><Skeleton h={48} w={48} r={999} mb={14}/><Skeleton h={14} w="70%" mb={8}/><Skeleton h={12} w="90%"/></div>)}</div>
        ) : filtered.length===0 ? (
          <Card><EmptyState icon={Users} title={q?'No results':'No staff yet'} description={q?'Try different search.':'Add your first staff member.'} action={!q&&<Button icon={UserPlus} onClick={()=>setModal('add')}>Add Staff</Button>}/></Card>
        ) : (
          <div className="staff-grid">
            {filtered.map((s,i) => (
              <Card key={s.id} className={`staff-card oa-card-hover fade-up stagger-${Math.min(i+1,5)}`}>
                <div className="staff-card-top"><div className="staff-avatar-lg">{s.full_name[0]}</div><Badge tone={s.is_active?'success':'neutral'}>{s.is_active?'Active':'Inactive'}</Badge></div>
                <h3 className="staff-card-name">{s.full_name}</h3>
                <p className="staff-card-email">{s.email}</p>
                <div className="staff-chips">{s.department&&<span className="chip">{s.department}</span>}{s.employee_code&&<span className="chip">{s.employee_code}</span>}</div>
                <div className="staff-card-actions">
                  <Button size="sm" variant="secondary" icon={Pencil} fullWidth onClick={()=>setModal(s)}>Edit</Button>
                  <Button size="sm" variant="danger" icon={Trash2} fullWidth onClick={()=>setDel(s)}>Remove</Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal open={Boolean(modal)} onClose={()=>setModal(null)} title={modal==='add'?'Add Staff Member':`Edit ${modal?.full_name||''}`}>
        {modal && <StaffForm staff={modal==='add'?null:modal} onSubmit={modal==='add'?handleCreate:handleUpdate} onCancel={()=>setModal(null)}/>}
      </Modal>

      <Modal open={Boolean(del)} onClose={()=>setDel(null)} title="Remove Staff" width={380}>
        <p style={{color:'var(--text-2)',fontSize:14,lineHeight:1.6}}>Permanently remove <strong>{del?.full_name}</strong> and all attendance records?</p>
        <div style={{display:'flex',gap:10,marginTop:8}}>
          <Button variant="secondary" fullWidth onClick={()=>setDel(null)}>Cancel</Button>
          <Button variant="danger" fullWidth onClick={handleDelete}>Remove</Button>
        </div>
      </Modal>
    </AppShell>
  )
}
