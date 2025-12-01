import PropTypes from 'prop-types';
import clsx from 'clsx';
import { IoChevronBack, IoChevronForward } from 'react-icons/io5';
import Button from './Button';

function Pagination({ 
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  showFirstLast = true,
  maxVisible = 5,
  className 
}) {
  const getPageNumbers = () => {
    const pages = [];
    const half = Math.floor(maxVisible / 2);
    
    let start = Math.max(1, currentPage - half);
    let end = Math.min(totalPages, start + maxVisible - 1);
    
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    return pages;
  };

  const pages = getPageNumbers();
  const showStartEllipsis = pages[0] > 1;
  const showEndEllipsis = pages[pages.length - 1] < totalPages;

  return (
    <nav className={clsx('flex items-center gap-1', className)}>
      {/* Previous Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        leftIcon={<IoChevronBack />}
      >
        Previous
      </Button>

      {/* First Page */}
      {showFirstLast && showStartEllipsis && (
        <>
          <PaginationButton
            page={1}
            currentPage={currentPage}
            onClick={onPageChange}
          />
          <span className="px-2 text-gray-500">...</span>
        </>
      )}

      {/* Page Numbers */}
      {pages.map((page) => (
        <PaginationButton
          key={page}
          page={page}
          currentPage={currentPage}
          onClick={onPageChange}
        />
      ))}

      {/* Last Page */}
      {showFirstLast && showEndEllipsis && (
        <>
          <span className="px-2 text-gray-500">...</span>
          <PaginationButton
            page={totalPages}
            currentPage={currentPage}
            onClick={onPageChange}
          />
        </>
      )}

      {/* Next Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        rightIcon={<IoChevronForward />}
      >
        Next
      </Button>
    </nav>
  );
}

function PaginationButton({ page, currentPage, onClick }) {
  return (
    <button
      onClick={() => onClick(page)}
      className={clsx(
        'min-w-[2.5rem] h-10 px-3 rounded-lg text-sm font-medium transition-colors',
        page === currentPage
          ? 'bg-primary-600 text-white'
          : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
      )}
    >
      {page}
    </button>
  );
}

PaginationButton.propTypes = {
  page: PropTypes.number.isRequired,
  currentPage: PropTypes.number.isRequired,
  onClick: PropTypes.func.isRequired,
};

Pagination.propTypes = {
  currentPage: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
  showFirstLast: PropTypes.bool,
  maxVisible: PropTypes.number,
  className: PropTypes.string,
};

export default Pagination;
