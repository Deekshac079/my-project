import React, { useState, useEffect, useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function FacultyForm({ data, setData }) {
    const emptyFaculty = {
        id: Date.now().toString(),
        name: '',
        councilNo: '',
        qualification: '',
        designation: '',
        department: '',
        overallExp: 0,
        email: '',
        mobile: '',
        dateOfJoining: null,
        profilePhoto: null,
    };

    const [faculties, setFaculties] = useState(data?.faculties || []);
    const [faculty, setFaculty] = useState(emptyFaculty);
    const [submitted, setSubmitted] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [expandedId, setExpandedId] = useState(null);
    const [saveMessage, setSaveMessage] = useState('');
    const facultyListRef = useRef(null);

    // Load from localStorage on component mount
    useEffect(() => {
        const savedFaculties = localStorage.getItem('facultiesData');
        if (savedFaculties) {
            try {
                const parsedFaculties = JSON.parse(savedFaculties);
                setFaculties(parsedFaculties);
                if (setData) {
                    setData(prev => ({
                        ...prev,
                        faculties: parsedFaculties
                    }));
                }
            } catch (error) {
                console.error('Error loading faculties from localStorage:', error);
            }
        }
    }, []);

    // Update parent component data whenever faculties change
    useEffect(() => {
        if (setData) {
            setData(prev => ({
                ...prev,
                faculties: faculties
            }));
        }
    }, [faculties, setData]);

    // Save to localStorage whenever faculties change
    const saveFacultiesToLocalStorage = (data) => {
        try {
            localStorage.setItem('facultiesData', JSON.stringify(data));
            setSaveMessage('✓ Data saved successfully');
            setTimeout(() => setSaveMessage(''), 3000);
        } catch (error) {
            console.error('Error saving to localStorage:', error);
            setSaveMessage('✗ Error saving data');
            setTimeout(() => setSaveMessage(''), 3000);
        }
    };

    const addNewFaculty = () => {
        setFaculty({ ...emptyFaculty, id: Date.now().toString() });
        setEditingId(null);
        setSubmitted(false);
    };

    const saveFaculty = () => {
        setSubmitted(true);

        if (faculty.name.trim()) {
            let _faculties = [...faculties];

            if (editingId) {
                // Edit mode
                const index = _faculties.findIndex(f => f.id === editingId);
                if (index !== -1) {
                    _faculties[index] = { ...faculty };
                }
            } else {
                // Add mode
                _faculties.push({ ...faculty });
            }

            setFaculties(_faculties);
            saveFacultiesToLocalStorage(_faculties);
            setFaculty(emptyFaculty);
            setEditingId(null);
            setSubmitted(false);
        }
    };

    const editFaculty = (fac) => {
        setFaculty(fac);
        setEditingId(fac.id);
        setSubmitted(false);
    };

    const cancelEdit = () => {
        setFaculty(emptyFaculty);
        setEditingId(null);
        setSubmitted(false);
    };

    const deleteFaculty = (id) => {
        const updatedFaculties = faculties.filter(f => f.id !== id);
        setFaculties(updatedFaculties);
        saveFacultiesToLocalStorage(updatedFaculties);
        if (expandedId === id) {
            setExpandedId(null);
        }
    };

    const clearAllData = () => {
        if (window.confirm('Are you sure you want to delete all faculty records? This action cannot be undone.')) {
            setFaculties([]);
            localStorage.removeItem('facultiesData');
            setSaveMessage('✓ All data cleared');
            setTimeout(() => setSaveMessage(''), 3000);
        }
    };

    const exportToPDF = async () => {
        if (faculties.length === 0) {
            setSaveMessage('✗ No faculty data to export');
            setTimeout(() => setSaveMessage(''), 3000);
            return;
        }

        try {
            setSaveMessage('📄 Generating PDF...');
            
            const pdf = new jsPDF('l', 'mm', 'a4'); // landscape
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            let yPosition = 15;

            // Add title
            pdf.setFontSize(18);
            pdf.setTextColor(34, 197, 94); // emerald-500
            pdf.text('Faculty Members Report', pageWidth / 2, yPosition, { align: 'center' });
            yPosition += 12;

            // Add date and count
            pdf.setFontSize(9);
            pdf.setTextColor(100, 116, 139); // slate-500
            pdf.text(`Generated on: ${new Date().toLocaleDateString()} | Total Members: ${faculties.length}`, pageWidth / 2, yPosition, { align: 'center' });
            yPosition += 10;

            // Table configuration
            const tableConfig = {
                startX: 10,
                startY: yPosition,
                margin: 10,
                columnSpacing: 2,
                rowHeight: 8,
                headerHeight: 10
            };

            const columns = [
                { header: 'S.No', key: 'sno', width: 10 },
                { header: 'Name', key: 'name', width: 32 },
                { header: 'Email', key: 'email', width: 40 },
                { header: 'Mobile', key: 'mobile', width: 22 },
                { header: 'Qualification', key: 'qualification', width: 24 },
                { header: 'Designation', key: 'designation', width: 36 },
                { header: 'Department', key: 'department', width: 28 },
                { header: 'Experience', key: 'experience', width: 20 },
                { header: 'Date Joined', key: 'dateJoined', width: 30 }
            ];

            let currentY = tableConfig.startY;
            let currentPage = 1;

            // Function to draw table header
            const drawTableHeader = () => {
                pdf.setFillColor(34, 197, 94); // emerald-500
                pdf.setTextColor(255, 255, 255);
                pdf.setFontSize(10);
                pdf.setFont(undefined, 'bold');

                let currentX = tableConfig.startX;

                // Draw header cells
                columns.forEach((col) => {
                    pdf.rect(currentX, currentY, col.width, tableConfig.headerHeight, 'F');
                    pdf.text(col.header, currentX + 2, currentY + 7, { 
                        maxWidth: col.width - 4,
                        overflow: 'ellipsis'
                    });
                    currentX += col.width;
                });

                // Draw bottom border of header
                pdf.setDrawColor(34, 197, 94);
                pdf.setLineWidth(0.5);
                pdf.line(tableConfig.startX, currentY + tableConfig.headerHeight, currentX, currentY + tableConfig.headerHeight);

                currentY += tableConfig.headerHeight;
            };

            // Draw initial header
            drawTableHeader();

            // Draw table rows
            pdf.setTextColor(0, 0, 0);
            pdf.setFont(undefined, 'normal');
            pdf.setFontSize(9);
            pdf.setLineWidth(0.3);

            faculties.forEach((fac, index) => {
                // Check if we need a new page
                if (currentY + tableConfig.rowHeight > pageHeight - 15) {
                    pdf.addPage();
                    currentPage++;
                    currentY = 15;
                    drawTableHeader();
                }

                // Alternate row background
                if (index % 2 === 0) {
                    pdf.setFillColor(245, 250, 250); // very light blue-gray
                    let currentX = tableConfig.startX;
                    columns.forEach((col) => {
                        pdf.rect(currentX, currentY, col.width, tableConfig.rowHeight, 'F');
                        currentX += col.width;
                    });
                }

                // Draw row borders
                pdf.setDrawColor(220, 225, 230); // light gray
                let currentX = tableConfig.startX;
                columns.forEach((col) => {
                    pdf.rect(currentX, currentY, col.width, tableConfig.rowHeight);
                    currentX += col.width;
                });

                // Draw row data
                pdf.setTextColor(51, 65, 85); // dark slate
                currentX = tableConfig.startX;
                
                const rowData = [
                    String(index + 1),
                    fac.name || '-',
                    fac.email || '-',
                    fac.mobile || '-',
                    fac.qualification || '-',
                    fac.designation || '-',
                    fac.department || '-',
                    String(fac.overallExp || '0') + ' yrs',
                    fac.dateOfJoining || '-'
                ];

                rowData.forEach((data, colIndex) => {
                    pdf.text(data, currentX + 2, currentY + 5.5, { 
                        maxWidth: columns[colIndex].width - 4,
                        overflow: 'ellipsis'
                    });
                    currentX += columns[colIndex].width;
                });

                currentY += tableConfig.rowHeight;
            });

            // Add footer
            pdf.setFontSize(8);
            pdf.setTextColor(128, 128, 128);
            pdf.text('Faculty Management System - Confidential', 10, pageHeight - 8);
            pdf.text(`Page ${currentPage}`, pageWidth - 20, pageHeight - 8, { align: 'right' });

            // Save the PDF
            pdf.save(`Faculty_Report_${new Date().getTime()}.pdf`);
            setSaveMessage('✓ PDF exported successfully');
            setTimeout(() => setSaveMessage(''), 3000);
        } catch (error) {
            console.error('Error exporting to PDF:', error);
            setSaveMessage('✗ Error exporting to PDF');
            setTimeout(() => setSaveMessage(''), 3000);
        }
    };

    const onInputChange = (e, name) => {
        const val = e.target.value;
        setFaculty({ ...faculty, [name]: val });
    };

    const handlePhotoUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFaculty({ ...faculty, profilePhoto: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="p-6 space-y-8 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 min-h-screen">
            {/* Add Faculty Form Section */}
            <div className="bg-gradient-to-br from-emerald-600/20 via-teal-600/10 to-cyan-600/20 border border-emerald-400/30 rounded-2xl p-8 shadow-2xl backdrop-blur-md">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-lg flex items-center justify-center text-2xl">
                        ➕
                    </div>
                    <h2 className="text-3xl font-extrabold bg-gradient-to-r from-emerald-300 to-teal-400 bg-clip-text text-transparent">
                        {editingId ? 'Edit Faculty Member' : 'Add New Faculty'}
                    </h2>
                </div>

                <div className="flex justify-center mb-6">
                    <div className="relative group">
                        <div className="w-24 h-24 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center text-5xl overflow-hidden border-4 border-emerald-400/50 shadow-lg">
                            {faculty.profilePhoto ? (
                                <img src={faculty.profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                '📷'
                            )}
                        </div>
                        <label className="absolute bottom-0 right-0 w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center cursor-pointer hover:bg-emerald-600 transition-all shadow-md">
                            <span className="text-white text-sm">+</span>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handlePhotoUpload}
                                className="hidden"
                            />
                        </label>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-5">
                    <div className="group">
                        <label className="block text-sm font-bold text-emerald-300 mb-3 uppercase tracking-wider">Full Name *</label>
                        <input
                            type="text"
                            value={faculty.name}
                            onChange={(e) => onInputChange(e, 'name')}
                            className="w-full px-5 py-3 bg-white/8 border-2 border-emerald-400/30 hover:border-emerald-400/60 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-emerald-400 focus:bg-white/15 focus:shadow-lg focus:shadow-emerald-500/20 transition-all duration-300"
                            placeholder="Enter full name"
                            autoFocus
                        />
                        {submitted && !faculty.name && (
                            <small className="text-red-400 text-sm mt-2 block font-semibold">✗ Name is required</small>
                        )}
                    </div>

                    <div className="group">
                        <label className="block text-sm font-bold text-emerald-300 mb-3 uppercase tracking-wider">Council No</label>
                        <input
                            type="text"
                            value={faculty.councilNo}
                            onChange={(e) => onInputChange(e, 'councilNo')}
                            className="w-full px-5 py-3 bg-white/8 border-2 border-emerald-400/30 hover:border-emerald-400/60 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-emerald-400 focus:bg-white/15 focus:shadow-lg focus:shadow-emerald-500/20 transition-all duration-300"
                            placeholder="e.g., BH-P-23-18565"
                        />
                    </div>

                    <div className="group">
                        <label className="block text-sm font-bold text-emerald-300 mb-3 uppercase tracking-wider">📧 Email</label>
                        <input
                            type="email"
                            value={faculty.email}
                            onChange={(e) => onInputChange(e, 'email')}
                            className="w-full px-5 py-3 bg-white/8 border-2 border-emerald-400/30 hover:border-emerald-400/60 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-emerald-400 focus:bg-white/15 focus:shadow-lg focus:shadow-emerald-500/20 transition-all duration-300"
                            placeholder="faculty@institution.edu"
                        />
                    </div>

                    <div className="group">
                        <label className="block text-sm font-bold text-emerald-300 mb-3 uppercase tracking-wider">📱 Mobile</label>
                        <input
                            type="tel"
                            value={faculty.mobile}
                            onChange={(e) => onInputChange(e, 'mobile')}
                            className="w-full px-5 py-3 bg-white/8 border-2 border-emerald-400/30 hover:border-emerald-400/60 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-emerald-400 focus:bg-white/15 focus:shadow-lg focus:shadow-emerald-500/20 transition-all duration-300"
                            placeholder="Enter mobile number"
                        />
                    </div>

                    <div className="group">
                        <label className="block text-sm font-bold text-emerald-300 mb-3 uppercase tracking-wider">🎓 Qualification</label>
                        <select
                            value={faculty.qualification}
                            onChange={(e) => onInputChange(e, 'qualification')}
                            className="w-full px-5 py-3 bg-slate-800 border-2 border-emerald-400/30 hover:border-emerald-400/60 rounded-xl text-white focus:outline-none focus:border-emerald-400 focus:bg-slate-700 focus:shadow-lg focus:shadow-emerald-500/20 transition-all duration-300"
                        >
                            <option value="">Select Qualification</option>
                            <option value="B.Pharm">B.Pharm</option>
                            <option value="M.Pharm">M.Pharm</option>
                            <option value="Ph.D">Ph.D</option>
                            <option value="B.Sc">B.Sc</option>
                            <option value="M.Sc">M.Sc</option>
                            <option value="D.Pharm">D.Pharm</option>
                        </select>
                    </div>

                    <div className="group">
                        <label className="block text-sm font-bold text-emerald-300 mb-3 uppercase tracking-wider">💼 Designation</label>
                        <select
                            value={faculty.designation}
                            onChange={(e) => onInputChange(e, 'designation')}
                            className="w-full px-5 py-3 bg-slate-800 border-2 border-emerald-400/30 hover:border-emerald-400/60 rounded-xl text-white focus:outline-none focus:border-emerald-400 focus:bg-slate-700 focus:shadow-lg focus:shadow-emerald-500/20 transition-all duration-300"
                        >
                            <option value="">Select Designation</option>
                            <option value="Professor">Professor</option>
                            <option value="Associate Professor">Associate Professor</option>
                            <option value="Assistant Professor">Assistant Professor</option>
                            <option value="Lecturer">Lecturer</option>
                            <option value="Senior Lecturer">Senior Lecturer</option>
                            <option value="Research Fellow">Research Fellow</option>
                            <option value="Teaching Assistant">Teaching Assistant</option>
                        </select>
                    </div>

                    <div className="group">
                        <label className="block text-sm font-bold text-emerald-300 mb-3 uppercase tracking-wider">🏢 Department</label>
                        <input
                            type="text"
                            value={faculty.department}
                            onChange={(e) => onInputChange(e, 'department')}
                            className="w-full px-5 py-3 bg-white/8 border-2 border-emerald-400/30 hover:border-emerald-400/60 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-emerald-400 focus:bg-white/15 focus:shadow-lg focus:shadow-emerald-500/20 transition-all duration-300"
                            placeholder="Enter department"
                        />
                    </div>

                    <div className="group">
                        <label className="block text-sm font-bold text-emerald-300 mb-3 uppercase tracking-wider">⏱️ Experience (years)</label>
                        <input
                            type="number"
                            value={faculty.overallExp}
                            onChange={(e) => setFaculty({ ...faculty, overallExp: parseInt(e.target.value) || 0 })}
                            className="w-full px-5 py-3 bg-white/8 border-2 border-emerald-400/30 hover:border-emerald-400/60 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-emerald-400 focus:bg-white/15 focus:shadow-lg focus:shadow-emerald-500/20 transition-all duration-300"
                            min="0"
                            placeholder="0"
                        />
                    </div>

                    <div className="group">
                        <label className="block text-sm font-bold text-emerald-300 mb-3 uppercase tracking-wider">📅 Date of Joining</label>
                        <input
                            type="date"
                            value={faculty.dateOfJoining ? faculty.dateOfJoining.split('T')[0] : ''}
                            onChange={(e) => setFaculty({ ...faculty, dateOfJoining: e.target.value })}
                            className="w-full px-5 py-3 bg-white/8 border-2 border-emerald-400/30 hover:border-emerald-400/60 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-emerald-400 focus:bg-white/15 focus:shadow-lg focus:shadow-emerald-500/20 transition-all duration-300"
                        />
                    </div>
                </div>

                <div className="flex justify-between items-center mt-8 pt-6 border-t border-emerald-400/20">
                    <div>
                        {saveMessage && (
                            <span className={`text-sm font-semibold transition-all duration-300 ${
                                saveMessage.includes('✓') ? 'text-emerald-400' : 'text-red-400'
                            }`}>
                                {saveMessage}
                            </span>
                        )}
                    </div>
                    <div className="flex justify-end gap-4">
                        {editingId && (
                            <button
                                onClick={cancelEdit}
                                className="px-8 py-3 bg-gray-600/50 hover:bg-gray-600 border border-gray-500/50 rounded-xl text-white font-bold transition-all duration-300 transform hover:scale-105 shadow-lg"
                            >
                                ✕ Cancel
                            </button>
                        )}
                        <button
                            onClick={saveFaculty}
                            className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 rounded-xl text-white font-bold transition-all duration-300 transform hover:scale-105 shadow-lg shadow-emerald-500/50"
                        >
                            {editingId ? '✓ Update Faculty' : '+ Add Faculty'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Faculty List Sections */}
            <div className="space-y-5">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-2 h-8 bg-gradient-to-b from-emerald-400 to-teal-500 rounded-full"></div>
                        <h3 className="text-2xl font-extrabold text-gray-100">
                            {faculties.length === 0 ? '📭 No faculty members added yet' : `👥 Faculty Members (${faculties.length})`}
                        </h3>
                    </div>
                    {faculties.length > 0 && (
                        <div className="flex items-center gap-2">
                            <button
                                onClick={exportToPDF}
                                className="px-5 py-2 bg-blue-600/30 hover:bg-blue-600/50 border border-blue-500/50 rounded-lg text-blue-300 hover:text-blue-200 font-semibold transition-all duration-300 text-sm"
                            >
                                📥 Export PDF
                            </button>
                            <button
                                onClick={clearAllData}
                                className="px-5 py-2 bg-red-600/30 hover:bg-red-600/50 border border-red-500/50 rounded-lg text-red-300 hover:text-red-200 font-semibold transition-all duration-300 text-sm"
                            >
                                🗑️ Clear All
                            </button>
                        </div>
                    )}
                </div>
                
                {faculties.map((fac, index) => (
                    <div
                        key={fac.id}
                        className="bg-gradient-to-r from-slate-700/50 to-slate-800/50 border border-emerald-400/20 rounded-xl overflow-hidden hover:border-emerald-400/50 hover:shadow-lg hover:shadow-emerald-500/10 transition-all duration-300 transform hover:scale-[1.01]"
                    >
                        {/* Faculty Header/Summary */}
                        <div
                            onClick={() => setExpandedId(expandedId === fac.id ? null : fac.id)}
                            className="px-6 py-5 cursor-pointer hover:bg-white/5 transition-all duration-300 flex justify-between items-center group"
                        >
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center text-lg font-bold text-slate-900 overflow-hidden flex-shrink-0 border-2 border-emerald-300/50">
                                        {fac.profilePhoto ? (
                                            <img src={fac.profilePhoto} alt={fac.name} className="w-full h-full object-cover" />
                                        ) : (
                                            index + 1
                                        )}
                                    </div>
                                    <h4 className="text-xl font-bold text-emerald-300 group-hover:text-emerald-200 transition">{fac.name}</h4>
                                </div>
                                <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-300">
                                    <span className="flex items-center gap-1">💼 {fac.designation || '-'}</span>
                                    <span className="flex items-center gap-1">🏢 {fac.department || '-'}</span>
                                    <span className="flex items-center gap-1">⏱️ {fac.overallExp} year(s)</span>
                                </div>
                            </div>
                            <div className="text-2xl text-emerald-400 transition-all duration-300 transform group-hover:text-emerald-300" style={{
                                transform: expandedId === fac.id ? 'rotate(180deg)' : 'rotate(0deg)'
                            }}>
                                ▼
                            </div>
                        </div>

                        {/* Faculty Details - Expanded */}
                        {expandedId === fac.id && (
                            <div className="border-t border-emerald-400/20 px-6 py-5 bg-gradient-to-b from-white/5 to-white/2 space-y-4">
                                {fac.profilePhoto && (
                                    <div className="flex justify-center mb-4">
                                        <img src={fac.profilePhoto} alt={fac.name} className="w-32 h-32 rounded-xl object-cover border-2 border-emerald-400/50 shadow-lg" />
                                    </div>
                                )}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex items-start gap-4 pb-4 border-b border-white/5">
                                        <span className="text-xl">🔢</span>
                                        <div className="flex-1">
                                            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Council No</label>
                                            <p className="text-white mt-1 font-semibold">{fac.councilNo || '-'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4 pb-4 border-b border-white/5">
                                        <span className="text-xl">🎓</span>
                                        <div className="flex-1">
                                            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Qualification</label>
                                            <p className="text-white mt-1 font-semibold">{fac.qualification || '-'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4 pb-4 border-b border-white/5">
                                        <span className="text-xl">📧</span>
                                        <div className="flex-1">
                                            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Email</label>
                                            <p className="text-white mt-1 font-semibold">{fac.email || '-'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4 pb-4 border-b border-white/5">
                                        <span className="text-xl">📱</span>
                                        <div className="flex-1">
                                            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Mobile</label>
                                            <p className="text-white mt-1 font-semibold">{fac.mobile || '-'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4 pb-4 border-b border-white/5">
                                        <span className="text-xl">🏢</span>
                                        <div className="flex-1">
                                            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Department</label>
                                            <p className="text-white mt-1 font-semibold">{fac.department || '-'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-4">
                                        <span className="text-xl">📅</span>
                                        <div className="flex-1">
                                            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Date of Joining</label>
                                            <p className="text-white mt-1 font-semibold">{fac.dateOfJoining || '-'}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex justify-end gap-3 mt-6 pt-5 border-t border-white/10">
                                    <button
                                        onClick={() => editFaculty(fac)}
                                        className="px-6 py-2 bg-blue-500/20 hover:bg-blue-500/40 border-2 border-blue-400/50 hover:border-blue-400 text-blue-300 hover:text-blue-200 rounded-lg font-bold transition-all duration-300 transform hover:scale-105"
                                    >
                                        ✏️ Edit
                                    </button>
                                    <button
                                        onClick={() => deleteFaculty(fac.id)}
                                        className="px-6 py-2 bg-red-500/20 hover:bg-red-500/40 border-2 border-red-400/50 hover:border-red-400 text-red-300 hover:text-red-200 rounded-lg font-bold transition-all duration-300 transform hover:scale-105"
                                    >
                                        🗑️ Delete
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}