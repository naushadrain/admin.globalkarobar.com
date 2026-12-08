"use client";

import { useState } from "react";
import CommonPageIndex from "../CommonInfo/CommonInfoPage";
import { POLICIES } from "../CommonInfo/policies.config";

export default function PoliciesPageIndex() {
  const [activePolicy, setActivePolicy] = useState(POLICIES[0]);

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Policies</h1>
          <p className="text-gray-600">Review our company policies and guidelines</p>
        </div>

        {/* Tabs Container */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
          {/* Tab Navigation */}
          <div className="flex overflow-x-auto scrollbar-hide border-b border-gray-200 bg-gray-50/50">
            <div className="flex gap-1 p-2 min-w-full">
              {POLICIES.map((policy) => (
                <button
                  key={policy.category}
                  onClick={() => setActivePolicy(policy)}
                  className={`
                    relative px-6 py-3 rounded-lg text-sm font-medium 
                    whitespace-nowrap transition-all duration-200
                    ${activePolicy.category === policy.category
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-900 hover:bg-white/50"
                    }
                  `}
                >
                  {policy.label}
                  {activePolicy.category === policy.category && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-blue-600 rounded-full" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Content Area */}
          <div className="p-8">
            <div className="animate-fadeIn">
              <CommonPageIndex
                title={activePolicy.title}
                category={activePolicy.category}
              />
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="text-center text-sm text-gray-500">
          <p>Last updated: {new Date().toLocaleDateString()}</p>
        </div>
      </div>

      <style>{`
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .animate-fadeIn {
    animation: fadeIn 0.3s ease-out;
  }

  .scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }

  .scrollbar-hide::-webkit-scrollbar {
    display: none;
  }
`}</style>

    </div>
  );
}