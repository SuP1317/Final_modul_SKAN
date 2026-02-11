import React from 'react';
import './ResultsPage.css';

const ResultsFooter = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="footer">
            <div className="container footer-container">
                <div className="footer-content">
                    <div className="footer-left">
                        <div className="footer-logo">
                            <img 
                                src="/images/logo-footer.png" 
                                alt="Логотип СКАН" 
                                className="footer-logo-img" 
                            />
                        </div>
                    </div>
                    <div className="footer-contacts">
                        <p>
                            <i className="fas fa-map-marker-alt"></i>
                            г. Москва, Цветной б-р, 40
                        </p>
                        <p>
                            <i className="fas fa-phone"></i>
                            +7 495 771 2111
                        </p>
                        <p>
                            <i className="fas fa-envelope"></i>
                            info@skan.ru
                        </p>
                    </div>
                </div>
                
                <div className="footer-bottom">
                    <div className="copyright">
                        <p>Copyright. {currentYear}</p>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default ResultsFooter;