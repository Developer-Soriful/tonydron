import React, { useState, useMemo, useEffect } from 'react';
import { BsExclamationCircle } from 'react-icons/bs';

// --- Shared Components ---
const DashboardCard = ({ title, children }) => (
    <div className="recent_activity_card">
        <h2>{title}</h2>
        {children}
    </div>
);

const ActivityItem = ({ title, description, time }) => (
    <div className="flex items-center justify-between gap-4 border-b border-gray-100 last:border-b-0 p-3">
        <div className='flex justify-center items-center gap-4'>
            <div className='recent_activity_list_icon p-[10px] rounded-full'>
                <BsExclamationCircle color='#CA8B06' size={28} />
            </div>
            <div className="flex-grow">
                <p className="text-[13.6px] text-[#333] font-medium">{title}</p>
                <p className="text-[11.9px] text-[#6B7280]">{description}</p>
                <p className="text-[10.2px] text-[#9CA3AF]">{time}</p>
            </div>
        </div>
        <div className='flex justify-center items-center gap-3'>
            {/* Add any right side icons if needed */}
        </div>
    </div>
);

// --- Main Component ---
const RecentActivityFeed = ({ data }) => {
    // Use parent data as initial state
    const [activityData, setActivityData] = useState(data?.activities || []);
    const [paginationMeta, setPaginationMeta] = useState({
        currentPage: data?.pagination?.currentPage || 1,
        totalPages: data?.pagination?.totalPages || 1,
        totalItems: data?.pagination?.totalItems || 0,
        itemsPerPage: data?.pagination?.itemsPerPage || 5,
    });

    const [currentPage, setCurrentPage] = useState(paginationMeta.currentPage);

    // Whenever parent data changes, update local state
    useEffect(() => {
        setActivityData(data?.activities || []);
        setPaginationMeta({
            currentPage: data?.pagination?.currentPage || 1,
            totalPages: data?.pagination?.totalPages || 1,
            totalItems: data?.pagination?.totalItems || 0,
            itemsPerPage: data?.pagination?.itemsPerPage || 5,
        });
        setCurrentPage(data?.pagination?.currentPage || 1);
    }, [data]);

    // Dynamic Page Number Generation
    const getPageNumbers = useMemo(() => {
        const pagesToShow = 5;
        const current = currentPage;
        const total = paginationMeta.totalPages;
        const delta = Math.floor(pagesToShow / 2);

        let start = current - delta;
        let end = current + delta;

        if (start < 1) {
            end = Math.min(total, end + (1 - start));
            start = 1;
        }
        if (end > total) {
            start = Math.max(1, start - (end - total));
            end = total;
        }

        const pages = [];
        for (let i = start; i <= end; i++) {
            pages.push(i);
        }
        return pages;
    }, [currentPage, paginationMeta.totalPages]);

    // Pagination Handlers
    const goToPreviousPage = () => {
        if (currentPage > 1 && data?.onPageChange) {
            data.onPageChange(currentPage - 1);
        }
    };
    const goToNextPage = () => {
        if (currentPage < paginationMeta.totalPages && data?.onPageChange) {
            data.onPageChange(currentPage + 1);
        }
    };
    const goToPage = (number) => {
        if (data?.onPageChange) {
            data.onPageChange(number);
        }
    };

    return (
        <DashboardCard title={<p className='recent_activity_heading'>Recent Activity</p>}>
            <div className="divide-y divide-gray-100 min-h-[300px]">
                {activityData.length > 0 ? (
                    activityData.map((activity) => (
                        <ActivityItem
                            key={activity.id}
                            title={activity.title}
                            description={activity.description}
                            time={activity.time}
                        />
                    ))
                ) : (
                    <div className="p-4 text-center text-gray-500">No activities found.</div>
                )}
            </div>

            {/* Pagination Footer */}
            {paginationMeta.totalItems > 0 && (
                <div className="mt-6 pt-4 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center text-sm text-gray-700">
                    <div className="pagination_left_content">
                        Showing <span className="font-semibold">{activityData.length}</span> (Page {currentPage}) of{' '}
                        <span className="font-semibold">{paginationMeta.totalItems}</span> requests
                    </div>

                    <nav className="flex items-center space-x-2" aria-label="Pagination">
                        <button
                            onClick={goToPreviousPage}
                            disabled={currentPage === 1}
                            className={`px-4 py-2 rounded-lg border border-[#CA8B06] bg-white text-gray-700 hover:bg-gray-50 transition 
                         ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            Previous
                        </button>

                        {getPageNumbers.map((number) => (
                            <button
                                key={number}
                                onClick={() => goToPage(number)}
                                className={`px-4 py-2 rounded-[6px] font-medium transition 
                           ${currentPage === number
                                        ? 'bg-[#CA8B06] text-white shadow-md'
                                        : 'bg-white border border-[#CA8B06]'
                                    }`}
                            >
                                {number}
                            </button>
                        ))}

                        <button
                            onClick={goToNextPage}
                            disabled={currentPage === paginationMeta.totalPages}
                            className={`px-4 py-2 rounded-lg border border-[#CA8B06] bg-white text-gray-700 hover:bg-gray-50 transition 
                         ${currentPage === paginationMeta.totalPages ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            Next
                        </button>
                    </nav>
                </div>
            )}
        </DashboardCard>
    );
};

export default RecentActivityFeed;
