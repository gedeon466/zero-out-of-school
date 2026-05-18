import { useEffect, useMemo, useState } from 'react';
import { FiBriefcase, FiHome, FiLayers, FiUsers } from 'react-icons/fi';

import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import DashboardCard from '../components/DashboardCard';
import SchoolFormModal from '../components/SchoolFormModal';
import AttendanceCard from '../components/AttendanceCard';
import AttendanceFormModal from '../components/AttendanceFormModal';
import API from '../services/api';


export default function Dashboard() {
    const [isSchoolModalOpen, setIsSchoolModalOpen] = useState(false);
    const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [attendanceSaving, setAttendanceSaving] = useState(false);

    const [kpis, setKpis] = useState({

        totalChildren: 0,
        reEnrolled: 0,
        schools: 0,
        ngoSupports: 0,
    });

    const [latestAbsences, setLatestAbsences] = useState([]);

    const fetchMetrics = async () => {
        try {
            const res = await API.get('/dashboard/metrics');
            setKpis(res.data || {});

            // Latest attendance absences widget
            const absRes = await API.get('/attendance/latest-absences');
            setLatestAbsences(absRes.data || []);
        } catch (err) {
            console.error('Failed to fetch dashboard metrics/absences:', err);
        }
    };


    useEffect(() => {
        fetchMetrics();
    }, []);

    const reEnrollProgress = useMemo(() => {
        if (!kpis.totalChildren) return null;
        return kpis.reEnrolled / kpis.totalChildren;
    }, [kpis.totalChildren, kpis.reEnrolled]);

    return (
        <div className="flex bg-gray-50 min-h-screen">
            <Sidebar />

            <div className="ml-64 w-full">
                <Navbar />

                <div className="p-6">
                    <div className="flex items-end justify-between gap-4 mb-6">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                            <p className="text-sm text-gray-500 mt-1">
                                Zero Out Of School System — key indicators overview.
                            </p>
                        </div>

                        <div className="hidden lg:flex items-center gap-3 text-sm text-gray-600">
                            <span className="inline-flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-blue-600" />
                                Live KPIs
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <DashboardCard
                            title="Total Children"
                            value={kpis.totalChildren}
                            subtitle="Registered in the system"
                            icon={FiUsers}
                            variant="blue"
                            onClick={() => {
                                window.location.href = '/total-children';
                            }}
                        />

                        <DashboardCard
                            title="Re-Enrolled"
                            value={kpis.reEnrolled}
                            subtitle={reEnrollProgress == null ? undefined : 'Re-enrollment progress'}
                            icon={FiHome}
                            variant="teal"
                            progress={reEnrollProgress}
                            onClick={() => {
                                window.location.href = '/re-enrolled';
                            }}
                        />

                        <DashboardCard
                            title="Schools"
                            value={kpis.schools}
                            subtitle="Active schools"
                            icon={FiLayers}
                            variant="purple"
                            onClick={() => setIsSchoolModalOpen(true)}
                        />

                        <DashboardCard
                            title="NGO Supports"
                            value={kpis.ngoSupports}
                            subtitle="Supported enrollments"
                            icon={FiBriefcase}
                            variant="orange"
                            onClick={() => {
                                window.location.href = '/ngo-supports';
                            }}
                        />

                        <AttendanceCard
                            latestAbsences={latestAbsences}
                            onClick={() => setIsAttendanceModalOpen(true)}
                        />


                    </div>

                    <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                            <h2 className="text-sm font-semibold text-gray-900">Re-enrollment snapshot</h2>
                            <p className="text-sm text-gray-500 mt-1">
                                Visual progress based on current KPI totals.
                            </p>

                            <div className="mt-5">
                                {reEnrollProgress == null ? (
                                    <div className="text-sm text-gray-500">No total children available to compute progress.</div>
                                ) : (
                                    <div>
                                        <div className="flex justify-between text-xs text-gray-500 mb-2">
                                            <span>
                                                {kpis.reEnrolled} of {kpis.totalChildren} re-enrolled
                                            </span>
                                            <span>{Math.round(reEnrollProgress * 100)}%</span>
                                        </div>
                                        <div className="h-3 w-full rounded-full bg-gray-100 overflow-hidden">
                                            <div
                                                className="h-full bg-gradient-to-r from-teal-600 to-cyan-600 transition-[width] duration-500"
                                                style={{ width: `${Math.round(reEnrollProgress * 100)}%` }}
                                            />
                                        </div>

                                        <div className="mt-4 grid grid-cols-2 gap-4">
                                            <div className="bg-gray-50 rounded-xl p-4">
                                                <div className="text-xs text-gray-500">Remaining</div>
                                                <div className="text-xl font-bold text-gray-900">{Math.max(0, kpis.totalChildren - kpis.reEnrolled)}</div>
                                            </div>
                                            <div className="bg-gray-50 rounded-xl p-4">
                                                <div className="text-xs text-gray-500">Completed</div>
                                                <div className="text-xl font-bold text-gray-900">{kpis.reEnrolled}</div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                            <h2 className="text-sm font-semibold text-gray-900">Quick actions</h2>
                            <div className="mt-4 flex flex-col gap-3">
                                <button
                                    className="text-left rounded-xl border border-gray-100 p-3 hover:bg-gray-50 transition"
                                    onClick={() => (window.location.href = '/total-children')}
                                >
                                    <div className="text-sm font-semibold text-gray-900">View Children</div>
                                    <div className="text-xs text-gray-500">Browse by status and district</div>
                                </button>
                                <button
                                    className="text-left rounded-xl border border-gray-100 p-3 hover:bg-gray-50 transition"
                                    onClick={() => setIsSchoolModalOpen(true)}
                                >
                                    <div className="text-sm font-semibold text-gray-900">Add School</div>
                                    <div className="text-xs text-gray-500">Maintain active school list</div>
                                </button>
                                <button
                                    className="text-left rounded-xl border border-gray-100 p-3 hover:bg-gray-50 transition"
                                    onClick={() => (window.location.href = '/ngo-supports')}
                                >
                                    <div className="text-sm font-semibold text-gray-900">NGO Supports</div>
                                    <div className="text-xs text-gray-500">See linked enrollment support</div>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <AttendanceFormModal
                    open={isAttendanceModalOpen}
                    onClose={() => setIsAttendanceModalOpen(false)}
                    onSubmit={async (payload) => {
                        setAttendanceSaving(true);
                        try {
                            await API.post('/attendance', payload);
                            alert('Attendance saved. If absence triggered SMS, check server logs.');
                            setIsAttendanceModalOpen(false);
                            // refresh metrics/widgets
                            fetchMetrics();
                        } catch (err) {
                            console.error('Failed to save attendance:', err);
                            alert(err?.response?.data?.message || 'Failed to save attendance');
                        } finally {
                            setAttendanceSaving(false);
                        }
                    }}
                    loading={attendanceSaving}
                />

                <SchoolFormModal
                    open={isSchoolModalOpen}
                    onClose={() => setIsSchoolModalOpen(false)}
                    onSubmit={async (data) => {
                        setIsSaving(true);
                        try {
                            const res = await API.post('/schools', data);
                            console.log('School created:', res.data);
                            alert('School saved successfully.');
                            setIsSchoolModalOpen(false);
                        } catch (err) {
                            console.error('Failed to save school:', err);
                            alert(err?.response?.data?.message || 'Failed to save school');
                        } finally {
                            setIsSaving(false);
                        }
                    }}
                    loading={isSaving}
                />

            </div>
        </div>
    );
}


