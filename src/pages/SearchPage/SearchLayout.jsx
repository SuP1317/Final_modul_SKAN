import React from 'react';
import './SearchPage.css';

const SearchLayout = ({ children }) => {
    return (
        <div className="search-layout">
            {children}
        </div>
    );
};

export default SearchLayout;