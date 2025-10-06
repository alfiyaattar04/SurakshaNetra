from flask import Blueprint, jsonify, request
from datetime import datetime, timedelta
from database import db
from models.darkweb_threat import DarkWebThreat
from utils.time_utils import get_ist_timestamp
import json

bp = Blueprint('darkweb', __name__, url_prefix='/api/darkweb')

@bp.route('/threats', methods=['GET'])
def get_threats():
    """Get all dark web threats with filtering options"""
    try:
        # Get query parameters
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        severity = request.args.get('severity', None)
        threat_category = request.args.get('category', None)
        status = request.args.get('status', None)
        days = request.args.get('days', 30, type=int)
        
        # Build query
        query = DarkWebThreat.query
        
        # Apply filters
        if severity:
            query = query.filter(DarkWebThreat.severity == severity)
        if threat_category:
            query = query.filter(DarkWebThreat.threat_category == threat_category)
        if status:
            query = query.filter(DarkWebThreat.status == status)
        
        # Filter by date range
        if days:
            cutoff_date = datetime.utcnow() - timedelta(days=days)
            query = query.filter(DarkWebThreat.created_at >= cutoff_date)
        
        # Order by created_at descending
        query = query.order_by(DarkWebThreat.created_at.desc())
        
        # Paginate
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)
        threats = [threat.to_dict() for threat in pagination.items]
        
        return jsonify({
            'threats': threats,
            'total': pagination.total,
            'page': page,
            'per_page': per_page,
            'pages': pagination.pages,
            'timestamp': get_ist_timestamp()
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/threats/<int:threat_id>', methods=['GET'])
def get_threat(threat_id):
    """Get a specific dark web threat by ID"""
    try:
        threat = DarkWebThreat.query.get_or_404(threat_id)
        return jsonify({
            'threat': threat.to_dict(),
            'timestamp': get_ist_timestamp()
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 404

@bp.route('/threats', methods=['POST'])
def create_threat():
    """Create a new dark web threat entry"""
    try:
        data = request.get_json()
        
        threat = DarkWebThreat(
            title=data.get('title'),
            description=data.get('description'),
            source_type=data.get('source_type'),
            source_name=data.get('source_name'),
            source_url=data.get('source_url'),
            clearnet_reference=data.get('clearnet_reference'),
            threat_category=data.get('threat_category'),
            severity=data.get('severity', 'medium'),
            threat_type=data.get('threat_type'),
            target_sector=data.get('target_sector'),
            target_organization=data.get('target_organization'),
            target_country=data.get('target_country', 'India'),
            is_india_related=data.get('is_india_related', True),
            threat_actors=json.dumps(data.get('threat_actors', [])),
            indicators_of_compromise=json.dumps(data.get('indicators_of_compromise', [])),
            leaked_data_type=data.get('leaked_data_type'),
            affected_records_count=data.get('affected_records_count'),
            risk_score=data.get('risk_score', 5.0),
            credibility_score=data.get('credibility_score', 5.0),
            urgency_level=data.get('urgency_level', 'medium'),
            status=data.get('status', 'new'),
            discovered_date=datetime.utcnow(),
            posted_date=datetime.fromisoformat(data['posted_date']) if data.get('posted_date') else None,
            tags=json.dumps(data.get('tags', [])),
            monitoring_priority=data.get('monitoring_priority', 'medium'),
            auto_alert=data.get('auto_alert', False)
        )
        
        db.session.add(threat)
        db.session.commit()
        
        return jsonify({
            'message': 'Dark web threat created successfully',
            'threat': threat.to_dict(),
            'timestamp': get_ist_timestamp()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/threats/<int:threat_id>', methods=['PUT'])
def update_threat(threat_id):
    """Update a dark web threat"""
    try:
        threat = DarkWebThreat.query.get_or_404(threat_id)
        data = request.get_json()
        
        # Update fields
        for key, value in data.items():
            if hasattr(threat, key) and key not in ['id', 'created_at']:
                if key in ['threat_actors', 'indicators_of_compromise', 'tags', 'related_incidents']:
                    setattr(threat, key, json.dumps(value) if isinstance(value, list) else value)
                else:
                    setattr(threat, key, value)
        
        threat.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'message': 'Dark web threat updated successfully',
            'threat': threat.to_dict(),
            'timestamp': get_ist_timestamp()
        })
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/threats/<int:threat_id>', methods=['DELETE'])
def delete_threat(threat_id):
    """Delete a dark web threat"""
    try:
        threat = DarkWebThreat.query.get_or_404(threat_id)
        db.session.delete(threat)
        db.session.commit()
        
        return jsonify({
            'message': 'Dark web threat deleted successfully',
            'timestamp': get_ist_timestamp()
        })
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/stats', methods=['GET'])
def get_stats():
    """Get dark web monitoring statistics"""
    try:
        days = request.args.get('days', 30, type=int)
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        
        # Total threats
        total_threats = DarkWebThreat.query.filter(
            DarkWebThreat.created_at >= cutoff_date
        ).count()
        
        # By severity
        critical_count = DarkWebThreat.query.filter(
            DarkWebThreat.severity == 'critical',
            DarkWebThreat.created_at >= cutoff_date
        ).count()
        
        high_count = DarkWebThreat.query.filter(
            DarkWebThreat.severity == 'high',
            DarkWebThreat.created_at >= cutoff_date
        ).count()
        
        # Active threats
        active_threats = DarkWebThreat.query.filter(
            DarkWebThreat.is_active == True,
            DarkWebThreat.created_at >= cutoff_date
        ).count()
        
        # Verified threats
        verified_threats = DarkWebThreat.query.filter(
            DarkWebThreat.is_verified == True,
            DarkWebThreat.created_at >= cutoff_date
        ).count()
        
        # By category
        categories = db.session.query(
            DarkWebThreat.threat_category,
            db.func.count(DarkWebThreat.id)
        ).filter(
            DarkWebThreat.created_at >= cutoff_date
        ).group_by(DarkWebThreat.threat_category).all()
        
        category_breakdown = {cat: count for cat, count in categories if cat}
        
        # By source type
        sources = db.session.query(
            DarkWebThreat.source_type,
            db.func.count(DarkWebThreat.id)
        ).filter(
            DarkWebThreat.created_at >= cutoff_date
        ).group_by(DarkWebThreat.source_type).all()
        
        source_breakdown = {src: count for src, count in sources if src}
        
        # Recent high-risk threats
        high_risk_threats = DarkWebThreat.query.filter(
            DarkWebThreat.risk_score >= 7.0,
            DarkWebThreat.created_at >= cutoff_date
        ).order_by(DarkWebThreat.risk_score.desc()).limit(10).all()
        
        return jsonify({
            'period': f'Last {days} days',
            'total_threats': total_threats,
            'critical_threats': critical_count,
            'high_severity_threats': high_count,
            'active_threats': active_threats,
            'verified_threats': verified_threats,
            'category_breakdown': category_breakdown,
            'source_breakdown': source_breakdown,
            'high_risk_threats': [threat.to_dict() for threat in high_risk_threats],
            'timestamp': get_ist_timestamp()
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/dashboard', methods=['GET'])
def get_dashboard():
    """Get dashboard data for dark web monitoring"""
    try:
        # Recent threats (last 24 hours)
        recent_cutoff = datetime.utcnow() - timedelta(hours=24)
        recent_threats = DarkWebThreat.query.filter(
            DarkWebThreat.created_at >= recent_cutoff
        ).order_by(DarkWebThreat.created_at.desc()).limit(10).all()
        
        # Critical alerts
        critical_alerts = DarkWebThreat.query.filter(
            DarkWebThreat.severity == 'critical',
            DarkWebThreat.is_active == True
        ).order_by(DarkWebThreat.created_at.desc()).limit(5).all()
        
        # Trending threat categories (last 7 days)
        week_cutoff = datetime.utcnow() - timedelta(days=7)
        trending = db.session.query(
            DarkWebThreat.threat_category,
            db.func.count(DarkWebThreat.id).label('count')
        ).filter(
            DarkWebThreat.created_at >= week_cutoff
        ).group_by(DarkWebThreat.threat_category).order_by(db.text('count DESC')).limit(5).all()
        
        # India-specific threats
        india_threats = DarkWebThreat.query.filter(
            DarkWebThreat.is_india_related == True,
            DarkWebThreat.created_at >= week_cutoff
        ).count()
        
        return jsonify({
            'recent_threats': [threat.to_dict() for threat in recent_threats],
            'critical_alerts': [alert.to_dict() for alert in critical_alerts],
            'trending_categories': [{'category': cat, 'count': count} for cat, count in trending],
            'india_specific_count': india_threats,
            'last_updated': get_ist_timestamp()
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/search', methods=['GET'])
def search_threats():
    """Search dark web threats"""
    try:
        query_text = request.args.get('q', '')
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        
        if not query_text:
            return jsonify({'error': 'Search query required'}), 400
        
        # Search in title, description, and target_organization
        query = DarkWebThreat.query.filter(
            db.or_(
                DarkWebThreat.title.ilike(f'%{query_text}%'),
                DarkWebThreat.description.ilike(f'%{query_text}%'),
                DarkWebThreat.target_organization.ilike(f'%{query_text}%')
            )
        ).order_by(DarkWebThreat.created_at.desc())
        
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)
        threats = [threat.to_dict() for threat in pagination.items]
        
        return jsonify({
            'threats': threats,
            'total': pagination.total,
            'page': page,
            'per_page': per_page,
            'pages': pagination.pages,
            'query': query_text,
            'timestamp': get_ist_timestamp()
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500
