import { useState } from "react";

type Tab = {
  label: string;
  value: string;
};

type TabsProps = {
  tabs: Tab[];
  defaultValue?: string;
  children: React.ReactNode;
};

export const Tabs = ({ tabs, defaultValue, children }: TabsProps) => {
  const [activeTab, setActiveTab] = useState(defaultValue || tabs[0].value);

  return (
    <div className="w-full">
      <div className="flex border-b border-gray-300">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={`
              px-4 py-2 text-sm font-medium
              ${
                activeTab === tab.value
                  ? "border-b-2 border[#f85606] text-[#f85606]"
                  : "text-gray-600 hover:text-[#f85606]"
              }
            `}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {Array.isArray(children)
          ? children.map(
              (child: any) =>
                child.props.value === activeTab && (
                  <div key={child.props.value}>{child}</div>
                )
            )
          : children}
      </div>
    </div>
  );
};

export const TabContent = ({
  children,
}: {
  value: string;
  children: React.ReactNode;
}) => <div>{children}</div>;
