import React, { Component, Fragment } from 'react';
import Tree from 'react-animated-tree';
import { connect } from 'react-redux';
import { filterPermission } from 'actions/groupAction';

import './style.css';

class TreeViewPermision extends Component {

  constructor(props) {
    super(props);
    this.state = {
      dataPermission: this.props.data
    };
  }

    treeOnClick = (permission, type) => {
      this.props.filterPermission(permission);
      // let lstPermission = [];
      // switch(type){
      //   case 1: {
      //     lstPermission = permissions;
      //     return this.props.dispatch({type:'change_permission', payload: lstPermission})
      //   }
      //   case 2:{
      //     lstPermission.push(permissions)
      //     return this.props.dispatch({type: 'change_permission', payload: lstPermission})
      //   }
      //   default: {
      //     lstPermission.push(permissions)
      //     return this.props.dispatch({type: 'change_permission', payload: this.props.listPermission})
      //   }
      // }
        //this.props.dispatch({type: 'change_permission', payload: permissions})
    }

    renderTreePermission(treePermission, index, deep) {
      // console.log('renderTreePermission START', treePermission, deep);
      const treePermissionBranches = treePermission.Branchs;
      const treePermissionHasChildren = Array.isArray(treePermissionBranches) && treePermissionBranches.length > 0;
      // console.log(`${treePermission.FunctionName} has ${treePermissionHasChildren ? treePermissionBranches.length: 0} children`);
      return treePermissionHasChildren ?
      (
        <Tree key={index} className="tree-hover" content={treePermission.FunctionName} canHide onClick={() => { this.treeOnClick(treePermission, deep) }}>
        {
          treePermission.Branchs.map((item, branchindex) => {
            return this.renderTreePermission(item, branchindex, deep + 1)
          })
        }
        </Tree>
      ) :
      (
        <div key={index} className="tree-hover" onClick={() => { this.treeOnClick(treePermission, deep) }}>
          <span>{treePermission.FunctionName}</span>
        </div>
        // <Tree key={index} content={`${index}.${deep} ${treePermission.FunctionName}`} onClick={() => { this.treeOnClick(treePermission, deep) }}>
        // </Tree>
      );
    }

    renderTreePermissions(){
      // console.log('renderTreePermissions START', this.props.treePermissions);
      // let data = this.state.dataPermission;
      const treePermissions = this.props.treePermissions;
      return (
        <div>
          <Tree content = "Tất cả" canHide open onClick={() => { this.treeOnClick(treePermissions, 0) }}>
          { treePermissions.Branchs.map((treePermission, index) => { 
            return (
              <Fragment key={index}>
                {this.renderTreePermission(treePermission, index, 1)}
              </Fragment>
            )
          }) }
          </Tree>
        </div>
      );
      
    }

    render() {
      return (
            <div>
              {this.renderTreePermissions()}
            </div>
        )
    }
}
const mapStateToProps = state => ({
  treePermissions: state.groupStore.treePermissions
});

export default connect(mapStateToProps, { filterPermission })(TreeViewPermision);
