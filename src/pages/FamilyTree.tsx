import { useState, useMemo, useEffect } from "react";
import { motion } from "motion/react";
import { InteractiveFamilyTree } from "@/components/family-tree/InteractiveFamilyTree";
import { AnimatedFamilyNode } from "@/components/family-tree/AnimatedFamilyNode";
import { calculateTreeLayout } from "@/components/family-tree/calculateTreeLayout";
import { apiService } from "@/services/api";

// Relationship Types
const RelationshipTypes = {
  Parent: 1,
  Child: 2,
  Spouse: 3,
  Sibling: 4,
  Grandparent: 5,
  Grandchild: 6,
  Uncle: 7,
  Aunt: 8,
  Nephew: 9,
  Niece: 10,
  Cousin: 11,
  ParentInLaw: 12
};

// Static family ID
const FAMILY_ID = "10F5987A-EE71-4F6C-AEDA-29A5B0ABECE5";

// Placeholder image for members without images
const PLACEHOLDER_IMAGE = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop";

interface Child {
  id: string;
  name: string;
  image: string | null;
  isMember: boolean;
}

interface Member {
  id: string;
  name: string;
  image: string | null;
  relationToOwner: string;
  relationTypeToOwner: number;
  children: Child[];
}

interface Owner {
  id: string;
  name: string;
  image: string | null;
}

interface FamilyData {
  owner: Owner;
  members: Member[];
}

const FamilyTree = () => {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [familyData, setFamilyData] = useState<FamilyData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch family tree data from API
  useEffect(() => {
    const fetchFamilyTree = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const data = await apiService.getFamilyTree(FAMILY_ID);
        
        // Transform API data to match our interface (handle null images)
        const transformedData: FamilyData = {
          owner: {
            id: data.owner.id,
            name: data.owner.name,
            image: data.owner.image || PLACEHOLDER_IMAGE
          },
          members: data.members.map(member => ({
            id: member.id,
            name: member.name,
            image: member.image || PLACEHOLDER_IMAGE,
            relationToOwner: member.relationToOwner,
            relationTypeToOwner: member.relationTypeToOwner,
            children: member.children.map(child => ({
              id: child.id,
              name: child.name,
              image: child.image || PLACEHOLDER_IMAGE,
              isMember: child.isMember
            }))
          }))
        };
        
        setFamilyData(transformedData);
      } catch (err) {
        console.error('Error fetching family tree:', err);
        setError(err instanceof Error ? err.message : 'Failed to load family tree');
      } finally {
        setIsLoading(false);
      }
    };

    fetchFamilyTree();
  }, []);

  // Calculate tree layout
  const { nodes, connections } = useMemo(() => {
    if (!familyData) return { nodes: [], connections: [] };
    return calculateTreeLayout(familyData);
  }, [familyData]);

  // SVG dimensions
  const svgWidth = 2400;
  const svgHeight = 1400;

  // Loading state
  if (isLoading) {
  return (
      <div className="h-[calc(100vh-8rem)] bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="text-gray-600 dark:text-gray-300">Loading family tree...</p>
                    </div>
                  </div>
    );
  }

  // Error state
  if (error || !familyData) {
    return (
      <div className="h-[calc(100vh-8rem)] bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4 max-w-md mx-auto p-6">
          <span className="material-symbols-outlined text-red-500 text-4xl">error</span>
          <p className="text-gray-600 dark:text-gray-300 text-center">{error || "Failed to load family tree"}</p>
                  </div>
                </div>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)] bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Interactive Tree Container */}
      <div className="h-full w-full bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm rounded-3xl shadow-2xl border-4 border-primary-200 dark:border-primary-800 overflow-hidden">
        <InteractiveFamilyTree width={svgWidth} height={svgHeight}>
              <svg 
                width={svgWidth} 
                height={svgHeight}
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="max-w-none"
              >
                {/* Define gradients and filters */}
                <defs>
                  <radialGradient id="glowGradient">
                    <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                  </radialGradient>
                  
                  <linearGradient id="crownGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fbbf24" />
                    <stop offset="100%" stopColor="#f59e0b" />
                  </linearGradient>
                  
                  <linearGradient id="youGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#d97706" />
                  </linearGradient>
                  
                  <filter id="shadowFilter">
                    <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.2"/>
                  </filter>
                </defs>
                
                {/* Transform to center the tree */}
                <g transform={`translate(${svgWidth / 2}, 50)`}>
                  {/* Draw connection lines */}
                  {connections.map((conn, index) => {
                    const fromNode = nodes.find(n => n.id === conn.from);
                    const toNode = nodes.find(n => n.id === conn.to);
                    
                    if (!fromNode || !toNode || fromNode.x === undefined || toNode.x === undefined) return null;
                    
                    const isHighlighted = hoveredNode === conn.from || hoveredNode === conn.to;
                    
                    // Different line styles for different connection types
                    let stroke = '#fcd34d';
                    let strokeWidth = 2;
                    let strokeDasharray = '';
                    
                    if (conn.type === 'spouse') {
                      stroke = '#fb923c';
                      strokeWidth = 3;
                    } else if (conn.type === 'sibling') {
                      stroke = '#fbbf24';
                      strokeDasharray = '5,5';
                      strokeWidth = 1.5;
                    }
                    
                    // Draw curved path for parent-child connections
                    if (conn.type === 'parent') {
                      const midY = (fromNode.y! + toNode.y!) / 2;
                      return (
                        <motion.path
                          key={index}
                          d={`M ${fromNode.x} ${fromNode.y! + 50} 
                              L ${fromNode.x} ${midY}
                              L ${toNode.x} ${midY}
                              L ${toNode.x} ${toNode.y! - 50}`}
                          stroke={isHighlighted ? '#f59e0b' : stroke}
                          strokeWidth={isHighlighted ? strokeWidth + 1 : strokeWidth}
                          fill="none"
                          strokeDasharray={strokeDasharray}
                          initial={{ pathLength: 0, opacity: 0 }}
                          animate={{ pathLength: 1, opacity: 1 }}
                          transition={{ duration: 0.8, delay: index * 0.05 }}
                        />
                      );
                    }
                    
                    // Spouse connection with heart
                    if (conn.type === 'spouse') {
                      const midX = (fromNode.x + toNode.x) / 2;
                      const midY = (fromNode.y! + toNode.y!) / 2;
                      
                      return (
                        <g key={index}>
                          <motion.line
                            x1={fromNode.x}
                            y1={fromNode.y}
                            x2={toNode.x}
                            y2={toNode.y}
                            stroke={isHighlighted ? '#fb7185' : stroke}
                            strokeWidth={isHighlighted ? strokeWidth + 1 : strokeWidth}
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={{ pathLength: 1, opacity: 1 }}
                            transition={{ duration: 0.5, delay: index * 0.05 }}
                          />
                          {/* Heart on spouse connection */}
                          <motion.g
                            transform={`translate(${midX}, ${midY})`}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.5 + index * 0.05, type: "spring" }}
                          >
                            <circle
                              cx="0"
                              cy="0"
                              r="10"
                              fill="white"
                              stroke="#fb923c"
                              strokeWidth="2"
                            />
                            <motion.path
                              d="M-4,-2 C-4,-4 -6,-5 -7,-4 C-8,-3 -8,-1 -6,1 L0,5 L6,1 C8,-1 8,-3 7,-4 C6,-5 4,-4 4,-2 C4,-4 2,-5 1,-4 C0,-3 0,-1 -2,1 Z"
                              fill="#fb7185"
                              transform="scale(0.7)"
                              animate={{ scale: [0.7, 0.85, 0.7] }}
                              transition={{ duration: 2, repeat: Infinity }}
                            />
                          </motion.g>
                        </g>
                      );
                    }
                    
                    // Straight line for sibling connections
                    return (
                      <motion.line
                        key={index}
                        x1={fromNode.x}
                        y1={fromNode.y}
                        x2={toNode.x}
                        y2={toNode.y}
                        stroke={isHighlighted ? '#f59e0b' : stroke}
                        strokeWidth={isHighlighted ? strokeWidth + 1 : strokeWidth}
                        strokeDasharray={strokeDasharray}
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.5, delay: index * 0.05 }}
                      />
                    );
                  })}
                  
                  {/* Draw all nodes */}
                  {nodes.map(node => (
                    node.x !== undefined && node.y !== undefined && (
                      <AnimatedFamilyNode
                        key={node.id}
                        id={node.id}
                        name={node.name}
                        image={node.image}
                        relation={node.relation}
                        isOwner={node.isOwner}
                        children={node.children}
                        x={node.x}
                        y={node.y}
                        onHover={setHoveredNode}
                        isHighlighted={hoveredNode === node.id}
                      />
                    )
                  ))}
                </g>
              </svg>
        </InteractiveFamilyTree>
      </div>
    </div>
  );
};

export default FamilyTree;
