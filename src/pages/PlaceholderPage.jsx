
import { useLocation, Link } from 'react-router-dom';
import { ArrowLeft, Clock } from 'lucide-react';

const pageInfo = {
    '/report': {
        title: 'Report an Incident',
        description: 'Submit a new campus safety incident.',
    },
    '/reports': {
        title: 'My Reports',
        description: 'Track the progress of your submitted reports.',
    },
    '/manage-incidents': {
        title: 'Manage Incidents',
        description: 'Review and manage reported campus incidents.',
    },
    '/hotspots': {
        title: 'Hotspot Summary',
        description: 'Explore anonymised campus safety statistics.',
    },
    '/tips': {
        title: 'Safety Tips',
        description: 'Discover useful campus safety information.',
    },
};

function PlaceholderPage() {
    const location = useLocation();
    const page = pageInfo[location.pathname];

    return (
        <div className="placeholder-page">
            <div className="placeholder-icon">
                <Clock size={30} />
            </div>

            <h1>{page?.title || 'Page Not Found'}</h1>

            <p>{page?.description || 'This page does not exist.'}</p>

            <span className="coming-soon">Coming in the next development stage</span>

            <Link to="/dashboard" className="back-link">
                <ArrowLeft size={16} />
                Back to Dashboard
            </Link>
        </div>
    );
}

export default PlaceholderPage;
