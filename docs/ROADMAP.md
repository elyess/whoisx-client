# Development Roadmap

## Overview

This roadmap outlines the phased migration of whoisx-client from a legacy WHOIS-only client to a modern RDAP-first library with comprehensive TLD support.

## Phase 1: Baseline & Compatibility ✅

**Goal**: Establish modern TypeScript build pipeline while maintaining backward compatibility.

**Milestones**:
- ✅ Repository baseline and housekeeping
- ✅ TypeScript configuration (strict mode, dual outputs)
- ✅ Build pipeline (tsup for ESM/CJS)
- ✅ Documentation framework
- ⏳ Modular source structure
- ⏳ Legacy compatibility layer

**Deliverables**:
- Modern build system with dual ESM/CJS outputs
- Comprehensive TypeScript configuration
- Documentation in `docs/` folder
- Compatibility layer preserving existing API
- UTF-8 encoding contract implementation

**Timeline**: Weeks 1-2 (Current)

## Phase 2: Unified API Foundation 🔄

**Goal**: Create the public API surface and implement core utilities.

**Milestones**:
- [ ] Core utilities (encoding, timeout, retry)
- [ ] Public type definitions (`LookupOptions`, `LookupResult`)
- [ ] Unified API functions (`lookupDomain`, `lookupIp`)
- [ ] Basic error model and handling
- [ ] Test suite foundation

**Deliverables**:
- `src/index.ts` - Public API entry point
- `src/utils/` - Shared utility modules
- `src/types/public.ts` - Public type definitions
- Comprehensive test coverage for utilities
- Working build with type checking

**Timeline**: Week 3

## Phase 3: RDAP-First Implementation 🔜

**Goal**: Implement RDAP client with fallback to WHOIS.

**Milestones**:
- [ ] RDAP HTTP client (`src/rdap/`)
- [ ] RDAP bootstrap discovery
- [ ] WHOIS TCP client refactoring (`src/transports/`)
- [ ] Transport selection logic
- [ ] RDAP → WHOIS fallback strategy

**Deliverables**:
- RDAP HTTPS client with JSON response handling
- RDAP bootstrap registry integration
- Unified transport layer
- Fallback logic: RDAP → WHOIS → Error
- Integration tests with real servers

**Timeline**: Weeks 4-5

## Phase 4: TLD Data Pipeline 📋

**Goal**: Generate comprehensive TLD server mappings from multiple sources.

**Milestones**:
- [ ] IANA TLD registry fetcher
- [ ] RDAP bootstrap fetcher  
- [ ] Community source aggregator
- [ ] Data classification and merging
- [ ] TypeScript codegen for TLD index
- [ ] Validation and testing suite

**Deliverables**:
- `scripts/tlds/` - Complete data pipeline
- `src/tlds/index.ts` - Generated TLD mappings
- Automated data updates (weekly)
- Server priority logic (RDAP → WHOIS → HTTP)
- TLD coverage validation

**Timeline**: Weeks 6-7

## Phase 5: Advanced Features ⏰

**Goal**: Implement advanced features for production use.

**Milestones**:
- [ ] Robust retry policies with exponential backoff
- [ ] AbortSignal timeout handling
- [ ] Rate limiting per server
- [ ] Connection pooling for high-volume usage
- [ ] Response caching (optional)

**Deliverables**:
- Production-ready retry and timeout logic
- Rate limiting to respect server policies
- Performance optimizations
- Memory management for long-running processes
- Benchmark suite

**Timeline**: Week 8

## Phase 6: Quality & Polish 🎯

**Goal**: Comprehensive testing, documentation, and developer experience.

**Milestones**:
- [ ] Comprehensive test coverage (>90%)
- [ ] Integration tests against real servers
- [ ] Performance benchmarking
- [ ] Complete API documentation (TypeDoc)
- [ ] Migration examples and guides

**Deliverables**:
- Full test suite with real-world scenarios
- Generated API documentation
- Performance benchmarks and optimizations
- Complete migration examples
- Example usage patterns

**Timeline**: Week 9

## Phase 7: Legacy Deprecation 🗑️

**Goal**: Remove legacy code and finalize API surface.

**Milestones**:
- [ ] Remove `src/core/client.ts`
- [ ] Remove legacy export paths
- [ ] Finalize breaking changes
- [ ] Update migration documentation
- [ ] Version 1.0 release preparation

**Deliverables**:
- Clean codebase without legacy compatibility
- Final API surface (no more breaking changes)
- Complete migration documentation
- Release notes and changelog
- Version 1.0.0 stable release

**Timeline**: Week 10

## Long-Term Vision (Post-1.0) 🌟

### Advanced RDAP Features
- [ ] RDAP object model parsing (domains, nameservers, entities)
- [ ] Structured response types beyond raw strings
- [ ] RDAP query parameters and search

### Performance & Scale
- [ ] Response streaming for large datasets
- [ ] Connection pooling and keep-alive
- [ ] Distributed caching layer
- [ ] Worker thread support

### Developer Experience  
- [ ] CLI tool for interactive queries
- [ ] VS Code extension for domain info
- [ ] Web interface for testing/debugging
- [ ] Prometheus metrics integration

### Protocol Extensions
- [ ] RDAP authentication support
- [ ] Custom WHOIS query formatting
- [ ] IPv6 RDAP bootstrap support
- [ ] Experimental protocol support

## Success Metrics

### Technical Metrics
- **Test Coverage**: >90% code coverage
- **Performance**: <2s average lookup time
- **Reliability**: <1% error rate on valid queries
- **Compatibility**: ESM + CJS support for Node.js 18+

### Usage Metrics  
- **API Stability**: Zero breaking changes post-1.0
- **Documentation**: Complete API coverage
- **Migration**: Clear upgrade path from legacy API
- **Adoption**: Community feedback and contributions

### Quality Metrics
- **TypeScript**: Strict mode with no `any` types
- **Dependencies**: Minimal production dependencies
- **Security**: No known vulnerabilities
- **Maintenance**: Automated updates for TLD data

## Risk Mitigation

### Technical Risks
- **RDAP Server Reliability**: Maintain WHOIS fallback
- **TLD Data Quality**: Multiple source validation
- **Breaking API Changes**: Semantic versioning and deprecation cycles

### Operational Risks
- **Upstream Dependencies**: Pin versions, security auditing
- **Data Pipeline Failures**: Graceful degradation, cached fallbacks
- **Performance Regression**: Continuous benchmarking

### Community Risks
- **Migration Complexity**: Comprehensive documentation and examples
- **Feature Requests**: Clear roadmap communication
- **Support Burden**: Self-service documentation and troubleshooting

The roadmap balances ambitious technical goals with practical migration concerns, ensuring users can adopt the new API incrementally while benefiting from modern RDAP-first architecture.