
const LEAVE_PRIORITIES = {
  'Sick Leave': 1,        
  'Medical Leave': 2,     
  'Maternity Leave': 3, 
  'Casual Leave': 4,     
  'Other': 5              
};

/**
 * Get priority level for a leave type
 * @param {string} leaveType - Type of leave
 * @returns {number} Priority level (1 = highest, 5 = lowest)
 */
const getLeavePriority = (leaveType) => {
  return LEAVE_PRIORITIES[leaveType] || LEAVE_PRIORITIES['Other'];
};

/**
 * 
 * @param {Array} leaves
 * @returns {Array}
 */
const sortLeavesByPriority = (leaves) => {
  return leaves.sort((a, b) => {
    const priorityA = getLeavePriority(a.leaveType);
    const priorityB = getLeavePriority(b.leaveType);
    
    if (priorityA !== priorityB) {
      return priorityA - priorityB;
    }
    
    // If same priority, sort by application date (newer first)
    return new Date(b.appliedAt) - new Date(a.appliedAt);
  });
};

module.exports = {
  getLeavePriority,
  sortLeavesByPriority,
  LEAVE_PRIORITIES
};

