'use strict';
// Presentation-only categories; no workflow transitions or permission changes.
const TAB_DEFS = {
 SUPER_ADMIN: [['review','Review'],['production','Produksi'],['approval','Approval'],['revision','Revisi'],['final','Final'],['publication','Publikasi']],
 COORDINATOR: [['review','Review'],['production','Produksi'],['revision','Revisi'],['final','Final'],['publication','Publikasi']],
 ASSISTANT_COORDINATOR: [['production','Tugas Produksi'],['revision','Revisi'],['review','Review Vendor'],['publication','Upload']],
 VENDOR: [['production','Tugas Produksi'],['revision','Revisi']],
 MANAGEMENT: [['approval','Persetujuan']],
 UPLOADER: [['publication','Tugas Upload']]
};
function workTabs(user, reviewCoordinators = new Set()) {
 return (TAB_DEFS[user.role] || []).filter(([key]) => key !== 'review' || user.role !== 'ASSISTANT_COORDINATOR' || reviewCoordinators.size > 0);
}
function workCategory(user,item,reviewCoordinators = new Set()) {
 const role=user.role,s=item.status;
 const assigned=item.production_assistant_id===user.id || item.created_by===user.id || (role==='VENDOR' && item.vendor_id && item.vendor_id===user.vendorId);
 const coordinator=role==='SUPER_ADMIN'||(role==='COORDINATOR'&&item.coordinator_id===user.id);
 const delegate=role==='ASSISTANT_COORDINATOR'&&item.production_mode==='VENDOR'&&item.created_by!==user.id&&reviewCoordinators.has(item.coordinator_id);
 const production=['REQUESTED','BRIEFED','ASSIGNED','IN_PRODUCTION'].includes(s);
 if ((coordinator||delegate)&&(['DRAFT_SUBMITTED','IN_REVIEW'].includes(s)||(s==='REQUESTED'&&item.proposal_origin==='VENDOR'&&item.brief_review_status==='SUBMITTED'))) return 'review';
 if (s==='APPROVAL_PENDING' && (role==='SUPER_ADMIN'||(role==='MANAGEMENT'&&item.approver_id===user.id))) return 'approval';
 if ((coordinator||((role==='ASSISTANT_COORDINATOR'||role==='VENDOR')&&assigned))&&s==='REVISION_REQUIRED') return 'revision';
 if ((role==='ASSISTANT_COORDINATOR'||role==='VENDOR')&&assigned&&production) return 'production';
 if (coordinator&&s==='APPROVED') return 'final';
 if (coordinator&&production) return 'production';
 if ((role==='UPLOADER'||role==='ASSISTANT_COORDINATOR')&&s==='SCHEDULED'&&Number(item.pendingUploadsForMe)>0) return 'publication';
 if (coordinator&&s==='SCHEDULED') return 'publication';
 return null;
}
module.exports={workTabs,workCategory};
