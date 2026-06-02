/**
 * TaskFlow Pro - Operational Engine & Live Alerts Analytics (Ultimate Core-Level Fix)
 */

if (!localStorage.getItem('isLoggedIn')) {
    window.location.href = '/';
}

const currentUser = JSON.parse(localStorage.getItem('currentUser')) || { name: 'AbdullahM' };
const activeUserEmail = localStorage.getItem('userEmail');

const priorityWeights = { 'high': 3, 'medium': 2, 'low': 1 };

// Global arrays configured automatically
let allGlobalTasks = [];
let tasks = [];
let editIndex = null;

let priorityChartInstance = null;
let statusChartInstance = null;

document.addEventListener('DOMContentLoaded', () => {
    const welcomeEl = document.getElementById('welcomeText');
    if (welcomeEl) {
        const fallbackName = currentUser.name ? currentUser.name : 'AbdullahM';
        welcomeEl.innerText = `Hi, ${fallbackName.split(' ')[0]}! 👋`;
    }

    const dateDisplay = document.getElementById('currentDate');
    if (dateDisplay) {
        dateDisplay.innerText = new Date().toLocaleDateString('en-US', { 
            weekday: 'long', day: 'numeric', month: 'long' 
        }).toUpperCase();
    }

    // Initialize core elements
    syncEngine();

    // Core Real-time Engine Loop
    setInterval(runLiveDeadlineMonitor, 30000);
    setTimeout(runLiveDeadlineMonitor, 1500);
});

function syncEngine() {
    allGlobalTasks = JSON.parse(localStorage.getItem('tasks')) || [];
    
    // 1. Filter out only current user tasks
    let userSpecificTasks = allGlobalTasks.filter(t => t.userEmail === activeUserEmail);
    
    // =========================================================================
    // ABSOLUTE BACKGROUND LEVEL SORTING ENGINE (HIGH -> MEDIUM -> LOW)
    // Yeh code tasks array ko read hone se pehle hi arrange kar dega!
    // =========================================================================
    userSpecificTasks.sort((a, b) => {
        const weightA = priorityWeights[String(a.priority).toLowerCase()] || 2; 
        const weightB = priorityWeights[String(b.priority).toLowerCase()] || 2; 
        
        if (weightA !== weightB) {
            return weightB - weightA; // High (3) -> Medium (2) -> Low (1)
        }
        
        const timeA = new Date(a.deadline).getTime() || Infinity; 
        const timeB = new Date(b.deadline).getTime() || Infinity;
        return timeA - timeB; 
    });
    
    // Assign sorted tasks arrays to global context
    tasks = userSpecificTasks;
    // =========================================================================

    // Execute standard dynamic renders safely
    if (typeof renderTasks === 'function') { try { renderTasks(); } catch(e){} }
    if (typeof renderSchedule === 'function') { try { renderSchedule(); } catch(e){} }
    if (typeof renderAnalytics === 'function') { try { renderAnalytics(); } catch(e){} }
}

// --- RENDERING MAIN DASHBOARD STREAM ---
function renderTasks() {
    const list = document.getElementById('tasksList');
    if (!list) {
        updateDashboardCounters();
        return;
    }
    list.innerHTML = '';

    if (tasks.length === 0) {
        list.innerHTML = `<div class="col-span-full text-center py-12 text-slate-400 font-medium">No tasks deployed yet. Click "Deploy New Task" to start fresh!</div>`;
        updateDashboardCounters();
        return;
    }

    const now = new Date().getTime();

    tasks.forEach((task) => {
        const globalIndex = allGlobalTasks.findIndex(t => 
            t.userEmail === task.userEmail && 
            t.title === task.title && 
            t.deadline === task.deadline
        );

        const cleanPriority = String(task.priority || 'Medium').trim().toLowerCase();
        const pColor = cleanPriority === 'high' ? 'bg-red-50 text-red-500 border-red-100' : 
                       cleanPriority === 'medium' ? 'bg-amber-50 text-amber-500 border-amber-100' : 
                       'bg-emerald-50 text-emerald-500 border-emerald-100';

        let statusLabel = '⚡ In Progress';
        let statusClass = 'bg-slate-100 text-slate-600 hover:bg-blue-600 hover:text-white cursor-pointer';
        let extraAttribute = '';
        
        const taskTime = task.deadline ? new Date(task.deadline).getTime() : null;

        if (task.completed) {
            statusLabel = '🎉 Completed';
            statusClass = 'bg-emerald-500 text-white cursor-not-allowed opacity-90';
            extraAttribute = 'disabled="true"'; 
        } else if (taskTime && now > taskTime) {
            statusLabel = '⚠️ Missed';
            statusClass = 'bg-red-500 text-white animate-pulse cursor-not-allowed';
            extraAttribute = 'disabled="true"';
        }

        list.innerHTML += `
            <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group relative">
                <div class="flex justify-between items-start mb-6">
                    <span class="px-3 py-1 rounded-full text-[10px] font-black uppercase border ${pColor}">
                        ${task.priority || 'Medium'}
                    </span>
                    <div class="flex gap-2">
                        <button onclick="openEditModal(${globalIndex}, '${escape(JSON.stringify(task))}')" class="w-8 h-8 rounded-full bg-blue-50 text-blue-500 hover:bg-blue-600 hover:text-white flex items-center justify-center transition-all cursor-pointer border-none outline-none">
                            <i class="fas fa-edit text-[10px]"></i>
                        </button>
                        <button onclick="deleteTask(${globalIndex})" class="w-8 h-8 rounded-full bg-red-50 text-red-500 hover:bg-red-600 hover:text-white flex items-center justify-center transition-all cursor-pointer border-none outline-none">
                            <i class="fas fa-trash text-[10px]"></i>
                        </button>
                    </div>
                </div>
                <h3 class="text-xl font-bold ${task.completed ? 'line-through text-slate-400' : 'text-slate-800'} mb-2">${task.title}</h3>
                <p class="text-slate-400 text-sm mb-6 line-clamp-2">${task.description || 'No detailed specifications.'}</p>
                <div class="flex justify-between items-center pt-4 border-t border-slate-50">
                    <span class="text-[11px] font-bold text-slate-400">
                        <i class="far fa-calendar-alt text-blue-500 mr-1"></i> ${task.deadline ? new Date(task.deadline).toLocaleString([], {month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'}) : 'No Date'}
                    </span>
                    <button onclick="toggleStatus(${globalIndex})" ${extraAttribute} class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all border-none outline-none ${statusClass}">
                        ${statusLabel}
                    </button>
                </div>
            </div>`;
    });
    updateDashboardCounters();
}

function updateDashboardCounters() {
    const now = new Date().getTime();
    const totalCountEl = document.getElementById('totalCount');
    const pendingCountEl = document.getElementById('pendingCount');
    const completedCountEl = document.getElementById('completedCount');

    if (totalCountEl) totalCountEl.innerText = tasks.length;
    
    const inProgressCount = tasks.filter(t => !t.completed && (!t.deadline || new Date(t.deadline).getTime() >= now)).length;
    if (pendingCountEl) pendingCountEl.innerText = inProgressCount;
    
    if (completedCountEl) completedCountEl.innerText = tasks.filter(t => t.completed).length;
}

// --- CRUD SYSTEM ACTIONS ---
function openCreateModal() {
    editIndex = null;
    const form = document.getElementById('taskForm');
    if(form) form.reset();
    const modalTitle = document.getElementById('modalTitle');
    if(modalTitle) modalTitle.innerText = 'Deploy Task Intel';
    
    const modal = document.getElementById('taskModal');
    if(modal) modal.classList.remove('hidden');
}

function openEditModal(globalIdx, escapedTaskString) {
    if (globalIdx === -1) return;
    editIndex = globalIdx;
    const task = JSON.parse(unescape(escapedTaskString));
    
    const now = new Date().getTime();
    const taskTime = task.deadline ? new Date(task.deadline).getTime() : null;
    if (task.completed || (taskTime && now > taskTime)) {
        alert("This task structure is finalized/archived and cannot be modified.");
        return;
    }
    
    if(document.getElementById('taskTitle')) document.getElementById('taskTitle').value = task.title;
    if(document.getElementById('taskDesc')) document.getElementById('taskDesc').value = task.description || '';
    if(document.getElementById('taskDateTime')) document.getElementById('taskDateTime').value = task.deadline;
    if(document.getElementById('taskPriority')) document.getElementById('taskPriority').value = task.priority;
    
    const modalTitle = document.getElementById('modalTitle');
    if(modalTitle) modalTitle.innerText = 'Modify Task Setup';
    
    const modal = document.getElementById('taskModal');
    if(modal) modal.classList.remove('hidden');
}

function closeModal() {
    const modal = document.getElementById('taskModal');
    if(modal) modal.classList.add('hidden');
}

function saveTask() {
    const titleEl = document.getElementById('taskTitle');
    const descEl = document.getElementById('taskDesc');
    const dateEl = document.getElementById('taskDateTime');
    const priorityEl = document.getElementById('taskPriority');

    if (!titleEl || !dateEl) return;

    const payload = {
        userEmail: activeUserEmail,
        title: titleEl.value.trim(),
        description: descEl ? descEl.value.trim() : '',
        deadline: dateEl.value,
        priority: priorityEl ? priorityEl.value : 'Medium',
        completed: editIndex !== null ? allGlobalTasks[editIndex].completed : false
    };

    if (!payload.title || !payload.deadline) {
        Swal.fire({
            icon: 'error',
            title: 'Missing Information',
            text: 'Please fill all required fields.'
        });
        return;
    }

    if (editIndex !== null) {
        allGlobalTasks[editIndex] = payload;

        Swal.fire({
            icon: 'success',
            title: 'Task Updated Successfully!',
            text: 'Task has been modified.',
            timer: 2000,
            showConfirmButton: false
        });

    } else {
        allGlobalTasks.push(payload);

        Swal.fire({
            icon: 'success',
            title: 'Task Added Successfully!',
            text: 'Your task has been deployed successfully.',
            timer: 2000,
            showConfirmButton: false
        });
    }

    localStorage.setItem('tasks', JSON.stringify(allGlobalTasks));

    closeModal();
    syncEngine();

    const form = document.getElementById('taskForm');
    if (form) form.reset();

    editIndex = null;
}

function deleteTask(globalIdx) {
    if (globalIdx === -1) return;
    if (confirm("Drop this task architecture?")) {
        allGlobalTasks.splice(globalIdx, 1);
        localStorage.setItem('tasks', JSON.stringify(allGlobalTasks));
        syncEngine();
    }
}

function toggleStatus(globalIdx) {
    if (globalIdx === undefined || globalIdx === -1) return;
    
    const targetTask = allGlobalTasks[globalIdx];
    if (!targetTask) return;

    const now = new Date().getTime();
    const taskTime = targetTask.deadline ? new Date(targetTask.deadline).getTime() : null;

    if (targetTask.completed || (taskTime && now > taskTime)) return;

    allGlobalTasks[globalIdx].completed = true;
    localStorage.setItem('tasks', JSON.stringify(allGlobalTasks));
    syncEngine();
}

// --- SCHEDULE TIMELINE LOGIC ---
function renderSchedule() {
    const todayList = document.getElementById('todayTasks');
    const upcomingList = document.getElementById('upcomingTasks');
    if (!todayList || !upcomingList) return;

    todayList.innerHTML = '';
    upcomingList.innerHTML = '';

    const todayStr = new Date().toISOString().split('T')[0];
    const now = new Date().getTime();
    
    let futureCount = 0;
    let todayTotal = 0;
    let todayCompleted = 0;

    tasks.forEach(task => {
        if (!task.deadline) return;
        const datePart = task.deadline.split('T')[0];
        const dateObj = new Date(task.deadline);
        const taskTime = dateObj.getTime();
        
        let borderIndicator = 'border-slate-100';
        let badgeAppend = '';

        if (task.completed) {
            borderIndicator = 'border-emerald-200 bg-emerald-50/20';
            badgeAppend = `<span class="text-[9px] font-black uppercase tracking-wider text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-md ml-2">Done</span>`;
        } else if (now > taskTime) {
            borderIndicator = 'border-red-200 bg-red-50/30';
            badgeAppend = `<span class="text-[9px] font-black uppercase tracking-wider text-red-600 bg-red-100 px-2 py-0.5 rounded-md ml-2 animate-pulse">⚠️ Missed</span>`;
        }

        const cleanPriorityDisplay = task.priority ? task.priority.charAt(0).toUpperCase() + task.priority.slice(1).toLowerCase() : 'Medium';

        const cardHtml = `
            <div class="bg-white p-6 rounded-[2.1rem] border ${borderIndicator} shadow-sm flex items-center gap-4 transition-all">
                <div class="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex flex-col items-center justify-center font-black text-xs uppercase shadow-sm">
                    <span>${dateObj.toLocaleString('default', { month: 'short' })}</span>
                    <span class="text-base">${dateObj.getDate()}</span>
                </div>
                <div class="flex-1 min-w-0">
                    <div class="flex items-center">
                        <h4 class="font-bold text-slate-800 truncate ${task.completed ? 'line-through text-slate-400' : ''}">${task.title}</h4>
                        ${badgeAppend}
                    </div>
                    <span class="text-[11px] text-slate-400 font-medium block mt-0.5">
                        <i class="far fa-clock mr-1 text-blue-500"></i>${dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                </div>
                <span class="text-[10px] font-extrabold px-2.5 py-1 rounded-lg bg-slate-50 text-slate-500 shadow-inner">${cleanPriorityDisplay}</span>
            </div>`;

        if (datePart === todayStr) {
            todayList.innerHTML += cardHtml;
            todayTotal++;
            if (task.completed) todayCompleted++;
        } else if (datePart > todayStr) {
            upcomingList.innerHTML += cardHtml;
            futureCount++;
        }
    });

    if (!todayList.innerHTML) todayList.innerHTML = `<p class="text-slate-400 text-sm py-4">No assignments active today.</p>`;
    if (!upcomingList.innerHTML) upcomingList.innerHTML = `<p class="text-slate-400 text-sm py-4">No future task pipeline logs.</p>`;

    const todayProgressPercent = todayTotal > 0 ? Math.round((todayCompleted / todayTotal) * 100) : 0;
    
    if (document.getElementById('todayProgressPercent')) document.getElementById('todayProgressPercent').innerText = `${todayProgressPercent}%`;
    if (document.getElementById('todayProgressBar')) document.getElementById('todayProgressBar').style.width = `${todayProgressPercent}%`;
    if (document.getElementById('upcomingCount')) document.getElementById('upcomingCount').innerText = `${futureCount} Pipeline Targets`;
}

// --- CRITICAL ALERT TRACKING ENGINE ---
function runLiveDeadlineMonitor() {
    const now = new Date().getTime();
    tasks.forEach(task => {
        if (task.completed || !task.deadline) return;
        const taskTime = new Date(task.deadline).getTime();
        const timeDifference = taskTime - now;
        if (timeDifference > 0 && timeDifference <= 5 * 60 * 1000) {
            const minutesLeft = Math.ceil(timeDifference / (60 * 1000));
            triggerDynamicScreenAlert(task.title, minutesLeft);
        }
    });
}

function triggerDynamicScreenAlert(taskTitle, minutesLeft) {
    let alertBox = document.getElementById('liveAppAlertContainer');
    if (!alertBox) {
        alertBox = document.createElement('div');
        alertBox.id = 'liveAppAlertContainer';
        alertBox.className = 'fixed bottom-6 right-6 z-50 space-y-3 max-w-sm w-full px-4';
        document.body.appendChild(alertBox);
    }
    const alertId = `alert-${btoa(taskTitle).substring(0, 10)}`;
    if (document.getElementById(alertId)) return;

    const singleAlertHtml = `
        <div id="${alertId}" class="bg-slate-900 border-l-4 border-amber-500 text-white p-5 rounded-2xl shadow-2xl flex items-start gap-4 animate-bounce relative overflow-hidden">
            <div class="w-8 h-8 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5 animate-pulse">
                <i class="fas fa-exclamation-triangle text-sm"></i>
            </div>
            <div class="flex-1 min-w-0">
                <h5 class="font-black text-sm tracking-tight text-amber-400">URGENT DEADLINE APPROACHING</h5>
                <p class="text-xs font-bold text-slate-200 mt-1 truncate">"${taskTitle}"</p>
                <p class="text-[11px] text-slate-400 font-medium mt-1">Completion time is below <span class="text-amber-400 font-extrabold">${minutesLeft} min</span>.</p>
            </div>
            <button onclick="document.getElementById('${alertId}').remove()" class="text-slate-500 hover:text-white transition-all bg-transparent border-none cursor-pointer outline-none">
                <i class="fas fa-times text-xs"></i>
            </button>
        </div>`;
    alertBox.innerHTML += singleAlertHtml;
}

function renderAnalytics() {
    const efficiencyTextEl = document.getElementById('efficiencyText');
    if (!efficiencyTextEl) return;

    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    let highs = 0, meds = 0, lows = 0;

    tasks.forEach(t => {
        const p = String(t.priority || 'medium').trim().toLowerCase();
        if (p === 'high') highs++;
        else if (p === 'low') lows++;
        else meds++;
    });

    const efficiencyFinal = total > 0 ? Math.round((completed / total) * 100) : 0;
    efficiencyTextEl.innerText = `${efficiencyFinal}%`;
    if(document.getElementById('highPriorityCount')) document.getElementById('highPriorityCount').innerText = highs;
    if(document.getElementById('totalCount')) document.getElementById('totalCount').innerText = total;

    const highPercent = total > 0 ? Math.round((highs / total) * 100) : 0;
    const medPercent = total > 0 ? Math.round((meds / total) * 100) : 0;
    const lowPercent = total > 0 ? Math.round((lows / total) * 100) : 0;

    if(document.getElementById('highPercentText')) document.getElementById('highPercentText').innerText = `${highPercent}%`;
    if(document.getElementById('medPercentText')) document.getElementById('medPercentText').innerText = `${medPercent}%`;
    if(document.getElementById('lowPercentText')) document.getElementById('lowPercentText').innerText = `${lowPercent}%`;

    if(document.getElementById('highBar')) document.getElementById('highBar').style.width = `${highPercent}%`;
    if(document.getElementById('medBar')) document.getElementById('medBar').style.width = `${medPercent}%`;
    if(document.getElementById('lowBar')) document.getElementById('lowBar').style.width = `${lowPercent}%`;
}

function logout() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('currentUser');
    window.location.href = '/';
}