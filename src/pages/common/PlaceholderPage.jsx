import {
    ArrowUpRight,
    Construction,
} from "lucide-react";

function PlaceholderPage({
    title,
    description,
    section,
}) {
    return (
        <section className="placeholder-page">
            <div className="placeholder-breadcrumb">
                <span>TCCI</span>

                <span>/</span>

                <span>{section}</span>

                <span>/</span>

                <strong>
                    {title}
                </strong>
            </div>

            <div className="placeholder-card">
                <div className="placeholder-icon">
                    <Construction size={26} />
                </div>

                <span className="placeholder-eyebrow">
                    {section}
                </span>

                <h1>
                    {title}
                </h1>

                <p>
                    {description}
                </p>

                <div className="placeholder-status">
                    <span className="status-dot" />

                    <span>
                        Frontend module scheduled for
                        development
                    </span>
                </div>

                <button
                    type="button"
                    className="placeholder-button"
                >
                    <span>
                        Module Overview
                    </span>

                    <ArrowUpRight size={17} />
                </button>
            </div>
        </section>
    );
}

export default PlaceholderPage;