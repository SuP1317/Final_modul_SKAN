import React, { useState } from 'react';
import DocumentCard from './DocumentCard';
import './ResultsPage.css';

const DocumentsSection = ({ documents, onShowMore, hasMore }) => {
    const [isLoading, setIsLoading] = useState(false);

    const handleShowMoreClick = async () => {
        if (isLoading || !hasMore) return;
        
        setIsLoading(true);
        try {
            await onShowMore();
        } finally {
            setIsLoading(false);
        }
    };

    if (documents.length === 0) {
        return (
            <div className="documents-section">
                <h2 className="documents-title">СПИСОК ДОКУМЕНТОВ</h2>
                <div className="no-documents">
                    <p>Документы не найдены</p>
                </div>
            </div>
        );
    }

    return (
        <div className="documents-section">
            <h2 className="documents-title">СПИСОК ДОКУМЕНТОВ</h2>
            
            <div className="documents-container">
                {documents.map((document) => (
                    <DocumentCard 
                        key={document.id} 
                        document={document} 
                    />
                ))}
            </div>

            {hasMore && (
                <div className="show-more-container">
                    <button 
                        className="show-more-button"
                        onClick={handleShowMoreClick}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Загрузка...' : 'Показать больше'}
                    </button>
                </div>
            )}
        </div>
    );
};

export default DocumentsSection;