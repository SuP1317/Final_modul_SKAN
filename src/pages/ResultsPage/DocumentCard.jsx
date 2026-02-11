import React from 'react';
import './ResultsPage.css';

const DocumentCard = ({ document }) => {
    const {
        issueDate,
        source,
        title,
        attributes,
        content,
        url
    } = document;

    // Определение тега и цвета
    const getTagInfo = () => {
        if (attributes.isTechNews) {
            return { text: 'Технические новости', color: '#7CE3E1' };
        } else if (attributes.isAnnouncement) {
            return { text: 'Анонсы и события', color: '#5970FF' };
        } else if (attributes.isDigest) {
            return { text: 'Сводки новостей', color: '#FFB64F' };
        }
        return { text: '', color: '' };
    };

    const tagInfo = getTagInfo();

    // Создаем безопасный HTML для контента
    const createMarkup = (html) => {
        return { __html: html };
    };

    return (
        <div className="document-card">
            <div className="document-header">
                <div className="document-date">{issueDate}</div>
                <a 
                    href={url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="document-source"
                >
                    {source.name}
                </a>
            </div>
            
            <h3 className="document-title">{title.text}</h3>
            
            {tagInfo.text && (
                <div 
                    className="document-tag"
                    style={{ backgroundColor: tagInfo.color }}
                >
                    {tagInfo.text}
                </div>
            )}
            
            {/* Изображение уже включено в markup */}
            <div className="document-content-wrapper">
                <div 
                    className="document-content"
                    dangerouslySetInnerHTML={createMarkup(content.markup)}
                />
            </div>
            
            <div className="document-footer">
                <a 
                    href={url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="read-source"
                >
                    Читать в источнике
                </a>
                <span className="word-count">
                    {attributes.wordCount.toLocaleString()} слов
                </span>
            </div>
        </div>
    );
};

export default DocumentCard;