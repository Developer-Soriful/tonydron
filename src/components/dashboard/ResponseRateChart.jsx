import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { responseRateData } from '../../constans';

// Reusing the DashboardCard for consistent styling
const DashboardCard = ({ title, children }) => (
    <div className="bg-white p-6 rate_success ">
        <h2 className="dashboard_overtime_rate_heading">{title}</h2>
        {children}
    </div>
);

// Custom Label component
const renderCustomizedLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    name,
    value,
    color
}) => {
    const RADIAN = Math.PI / 180;

    const textX =
        cx + (outerRadius + 20) * Math.cos(-midAngle * RADIAN);
    const textY =
        cy + (outerRadius + 20) * Math.sin(-midAngle * RADIAN);

    const lineStartX =
        cx + (outerRadius - 5) * Math.cos(-midAngle * RADIAN);
    const lineStartY =
        cy + (outerRadius - 5) * Math.sin(-midAngle * RADIAN);

    const lineEndX =
        cx + (outerRadius + 15) * Math.cos(-midAngle * RADIAN);
    const lineEndY =
        cy + (outerRadius + 15) * Math.sin(-midAngle * RADIAN);

    const textAnchor = textX > cx ? "start" : "end";

    return (
        <g>
            {(name === "Success" || name === "Failed") && (
                <>
                    <path
                        d={`M${lineStartX},${lineStartY}L${lineEndX},${lineEndY}`}
                        stroke={color}
                        fill="none"
                    />
                    <circle cx={lineEndX} cy={lineEndY} r={3} fill={color} />
                </>
            )}

            <text
                x={textX + (textAnchor === "start" ? 5 : -5)}
                y={textY}
                fill="#333"
                textAnchor={textAnchor}
                dominantBaseline="central"
                className="text-sm font-medium"
            >
                {`${name} ${value}%`}
            </text>
        </g>
    );
};

const ResponseRateChart = ({ data }) => {
    // Raw backend data → convert to array
    const rawValues = Object.values(data); // Example: [1, 99]

    // Define chart labels & colors
    const labels = ["Success", "Failed"];
    const colors = ["#FFC107", "#343A40"];

    // Convert to full chart data object
    const responseChart = rawValues.map((value, index) => ({
        name: labels[index],
        value,
        color: colors[index]
    }));

    return (
        <DashboardCard title="Response Rate Success">
            <div className="flex flex-col items-center justify-center -mt-4">
                <ResponsiveContainer width="100%" height={324}>
                    <PieChart>
                        <Pie
                            data={responseChart}
                            cx="50%"
                            cy="50%"
                            innerRadius={70}
                            outerRadius={90}
                            paddingAngle={5}
                            dataKey="value"
                            label={renderCustomizedLabel}
                            labelLine={false}
                        >
                            {responseChart.map((entry, index) => (
                                <Cell key={index} fill={entry.color} />
                            ))}
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>

                {/* Custom Legend */}
                <div className="flex justify-center gap-6 mt-4">
                    {responseChart.map((entry, index) => (
                        <div key={index} className="flex items-center">
                            <span
                                className="inline-block w-4 h-4 rounded-sm mr-2"
                                style={{ backgroundColor: entry.color }}
                            ></span>
                            <span className="text-sm text-gray-700">{entry.name}</span>
                        </div>
                    ))}
                </div>
            </div>
        </DashboardCard>
    );
};

export default ResponseRateChart;
