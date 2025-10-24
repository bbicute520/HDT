import React, { useContext } from 'react';
import { AppContext, IAppContext } from '../../App';

const FeedbackView: React.FC = () => {
    const { feedback } = useContext(AppContext) as IAppContext;
    
    const renderStars = (rating: number) => {
        return Array(5).fill(0).map((_, i) => (
            <span key={i} className={`text-xl ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`}>★</span>
        ));
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-brand-dark mb-6">Customer Feedback</h2>
            <div className="space-y-4">
                {feedback.length > 0 ? (
                    feedback.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(fb => (
                        <div key={fb.id} className="border p-4 rounded-lg">
                            <div className="flex justify-between items-center mb-2">
                                <div>{renderStars(fb.rating)}</div>
                                <span className="text-sm text-gray-500">{new Date(fb.createdAt).toLocaleDateString()}</span>
                            </div>
                            <p className="text-gray-700">{fb.comment || <i>No comment provided.</i>}</p>
                        </div>
                    ))
                ) : (
                    <p className="text-gray-500">No feedback has been submitted yet.</p>
                )}
            </div>
        </div>
    );
};

export default FeedbackView;
