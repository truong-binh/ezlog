import React, { Component } from 'react';
import { UnControlled as CodeMirror } from 'react-codemirror2';
import { Card, CardBody, CardHeader } from 'reactstrap';

import 'codemirror/lib/codemirror';
import 'codemirror/lib/codemirror.css';
import 'codemirror/mode/javascript/javascript';
import 'codemirror/mode/markdown/markdown';
import 'codemirror/mode/xml/xml';
import 'codemirror/theme/eclipse.css';
import 'codemirror/theme/material.css';

// const defaults = sampleCode

class CodeEditorsFormulas extends Component {
  constructor(props) {
    super(props);
    this.state = {
      readOnly: false,
      theme: 'material',
      mode: 'javascript',
      code: props.value
    };
  }

  componentDidMount() {
    if (this.editor.editor.options.autofocus) {
      this.editor.editor.setSize('100%', '50vh');
      this.editor.editor.focus();
    }
  }

  render() {
    const options = {
      lineNumbers: true,
      readOnly: this.state.readOnly,
      mode: this.state.mode,
      theme: this.state.theme,
      autofocus: true
    };
    // temp fix
    if (this.instance) {
      setTimeout(() => this.instance.refresh(), 200);
    }

    return (
      <Card>
        <CardHeader>Cấu hình định mức</CardHeader>
        <CardBody>
          <CodeMirror
            ref={(node) => (this.editor = node)}
            value={this.state.code}
            options={options}
            // onBeforeChange={(editor, data, value) => {
            //   this.setState({ value });
            //   //   this.props.changeValueCode(value);
            //   //   this.testDp(value);
            // }}
            onChange={(editor, metadata, value) => this.props.changeValueCode(value)}
            editorDidMount={(editor) => {
              // temp fix
              this.instance = editor;
            }}
          />
        </CardBody>
      </Card>
    );
  }
}

export default CodeEditorsFormulas;
